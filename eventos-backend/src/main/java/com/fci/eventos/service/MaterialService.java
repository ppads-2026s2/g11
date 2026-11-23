package com.fci.eventos.service;

import com.fci.eventos.config.Relogio;
import com.fci.eventos.dto.request.MaterialRequest;
import com.fci.eventos.dto.response.MaterialResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Evento;
import com.fci.eventos.model.Material;
import com.fci.eventos.model.MaterialArquivo;
import com.fci.eventos.model.Sessao;
import com.fci.eventos.repository.EventoRepository;
import com.fci.eventos.repository.MaterialArquivoRepository;
import com.fci.eventos.repository.MaterialRepository;
import com.fci.eventos.repository.SessaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class MaterialService {

    /** Limite por arquivo (o proxy da Vercel não aceita corpos muito maiores que isso). */
    public static final long TAMANHO_MAXIMO = 4L * 1024 * 1024;

    private static final Set<String> TIPOS_ACEITOS = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp",
            "application/pdf",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/zip", "text/plain", "video/mp4");

    public record Arquivo(byte[] conteudo, String contentType, String nome) {}

    private final MaterialRepository materialRepository;
    private final MaterialArquivoRepository arquivoRepository;
    private final EventoRepository eventoRepository;
    private final SessaoRepository sessaoRepository;
    private final Relogio relogio;

    /** Participantes veem só o que foi publicado; o organizador vê tudo. */
    @Transactional(readOnly = true)
    public List<MaterialResponse> listar(Long eventoId, boolean organizador) {
        if (!eventoRepository.existsById(eventoId)) {
            throw new ResourceNotFoundException("Evento não encontrado");
        }
        List<Material> materiais = organizador
                ? materialRepository.findByEventoIdOrderByCriadoEmDesc(eventoId)
                : materialRepository.findByEventoIdAndPublicadoTrueOrderByPublicadoEmDesc(eventoId);
        return materiais.stream().map(MaterialResponse::from).toList();
    }

    @Transactional
    public MaterialResponse criar(Long eventoId, MaterialRequest request, MultipartFile arquivo) {
        Evento evento = eventoRepository.findById(eventoId)
                .orElseThrow(() -> new ResourceNotFoundException("Evento não encontrado"));

        Sessao sessao = null;
        if (request.getSessaoId() != null) {
            sessao = sessaoRepository.findById(request.getSessaoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
            if (!sessao.getEvento().getId().equals(eventoId)) {
                throw new ConflictException("A sessão escolhida não pertence a este evento.");
            }
        }

        boolean temArquivo = arquivo != null && !arquivo.isEmpty();
        String url = request.getUrl() == null || request.getUrl().isBlank() ? null : request.getUrl().trim();
        if (temArquivo == (url != null)) {
            throw new ConflictException("Envie um arquivo ou informe um link (apenas um dos dois).");
        }
        if (temArquivo) {
            validarArquivo(arquivo);
        }

        LocalDateTime agora = relogio.agora();
        Material material = materialRepository.save(Material.builder()
                .evento(evento)
                .sessao(sessao)
                .titulo(request.getTitulo().trim())
                .descricao(request.getDescricao() == null || request.getDescricao().isBlank() ? null : request.getDescricao().trim())
                .tipo(request.getTipo())
                .url(url)
                .nomeArquivo(temArquivo ? nomeSeguro(arquivo.getOriginalFilename()) : null)
                .contentType(temArquivo ? arquivo.getContentType() : null)
                .tamanho(temArquivo ? arquivo.getSize() : null)
                .publicado(request.isPublicar())
                .criadoEm(agora)
                .publicadoEm(request.isPublicar() ? agora : null)
                .build());

        if (temArquivo) {
            try {
                arquivoRepository.save(MaterialArquivo.builder().material(material).conteudo(arquivo.getBytes()).build());
            } catch (IOException e) {
                throw new ConflictException("Não foi possível ler o arquivo enviado.");
            }
        }

        return MaterialResponse.from(material);
    }

    @Transactional
    public MaterialResponse alterarPublicacao(Long id, boolean publicado) {
        Material material = buscar(id);
        material.setPublicado(publicado);
        material.setPublicadoEm(publicado ? relogio.agora() : null);
        return MaterialResponse.from(materialRepository.save(material));
    }

    @Transactional
    public void excluir(Long id) {
        Material material = buscar(id);
        arquivoRepository.excluirDoMaterial(id);
        materialRepository.delete(material);
    }

    /** Arquivo de um material publicado (ou de qualquer material, para o organizador). */
    @Transactional(readOnly = true)
    public Arquivo arquivo(Long id, boolean organizador) {
        Material material = buscar(id);
        if (!material.isPublicado() && !organizador) {
            throw new ResourceNotFoundException("Material não encontrado");
        }
        MaterialArquivo arquivo = arquivoRepository.findByMaterialId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Este material é um link, não um arquivo."));
        return new Arquivo(arquivo.getConteudo(), material.getContentType(), material.getNomeArquivo());
    }

    private void validarArquivo(MultipartFile arquivo) {
        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new ConflictException("O arquivo deve ter no máximo 4 MB.");
        }
        if (arquivo.getContentType() == null || !TIPOS_ACEITOS.contains(arquivo.getContentType())) {
            throw new ConflictException("Tipo de arquivo não aceito. Envie imagem, PDF, apresentação, documento, planilha, ZIP ou MP4.");
        }
    }

    private String nomeSeguro(String nome) {
        String base = nome == null || nome.isBlank() ? "arquivo" : nome;
        base = base.replaceAll("[\\\\/:*?\"<>|\\r\\n]", "_");
        return base.length() > 255 ? base.substring(base.length() - 255) : base;
    }

    private Material buscar(Long id) {
        return materialRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Material não encontrado"));
    }
}
