package com.fci.eventos.dto.response;
import com.fci.eventos.model.Inscricao;
import lombok.Builder;
import java.time.LocalDateTime;
@Builder
public record InscricaoResponse(Long id, Long sessaoId, String sessaoTitulo, Long eventoId, String eventoTitulo, String espacoNome, LocalDateTime inicio, LocalDateTime fim, String status, LocalDateTime criadaEm, String participanteNome, String participanteEmail) {
 public static InscricaoResponse from(Inscricao i) { var s=i.getSessao(); return InscricaoResponse.builder().id(i.getId()).sessaoId(s.getId()).sessaoTitulo(s.getTitulo()).eventoId(s.getEvento().getId()).eventoTitulo(s.getEvento().getTitulo()).espacoNome(s.getEspaco().getNome()).inicio(s.getInicio()).fim(s.getFim()).status(i.getStatus().name()).criadaEm(i.getCriadaEm()).participanteNome(i.getUsuario().getNome()).participanteEmail(i.getUsuario().getEmail()).build(); }
}
