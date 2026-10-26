package com.fci.eventos.service;

import com.fci.eventos.dto.response.InscricaoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.*;
import com.fci.eventos.model.enums.StatusInscricao;
import com.fci.eventos.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor
public class InscricaoService {
 private final InscricaoRepository inscricaoRepository;
 private final SessaoRepository sessaoRepository;
 private final UsuarioRepository usuarioRepository;
 @PersistenceContext private EntityManager entityManager;

 @Transactional
 public InscricaoResponse inscrever(String email, Long sessaoId) {
  // Lock da sessão serializa inscrições concorrentes e evita ultrapassar a capacidade.
  Sessao sessao = sessaoRepository.findByIdForUpdate(sessaoId).orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
  Usuario usuario = usuarioRepository.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
  if (!sessao.getInicio().isAfter(LocalDateTime.now())) throw new ConflictException("As inscrições para esta sessão foram encerradas.");
  var existente = inscricaoRepository.findByUsuarioIdAndSessaoId(usuario.getId(), sessaoId);
  if (existente.isPresent() && existente.get().getStatus() != StatusInscricao.CANCELADA) throw new ConflictException("Você já está inscrito ou na fila de espera desta sessão.");
  long confirmadas = inscricaoRepository.countBySessaoIdAndStatus(sessaoId, StatusInscricao.CONFIRMADA);
  StatusInscricao status = confirmadas < sessao.getCapacidade() ? StatusInscricao.CONFIRMADA : StatusInscricao.FILA_ESPERA;
  Inscricao i = existente.orElseGet(() -> Inscricao.builder().usuario(usuario).sessao(sessao).criadaEm(LocalDateTime.now()).build());
  i.setStatus(status); i.setCriadaEm(LocalDateTime.now()); i.setAtualizadaEm(null);
  return InscricaoResponse.from(inscricaoRepository.save(i));
 }

 @Transactional
 public InscricaoResponse cancelar(String email, Long inscricaoId) {
  Inscricao i = inscricaoRepository.findById(inscricaoId).orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada"));
  if (!i.getUsuario().getEmail().equalsIgnoreCase(email)) throw new ConflictException("Você só pode cancelar sua própria inscrição.");
  if (i.getStatus() == StatusInscricao.CANCELADA) throw new ConflictException("Esta inscrição já foi cancelada.");
  Sessao sessao = sessaoRepository.findByIdForUpdate(i.getSessao().getId()).orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
  entityManager.refresh(i); // revalida o status após aguardar o lock da sessão
  if (i.getStatus() == StatusInscricao.CANCELADA) throw new ConflictException("Esta inscrição já foi cancelada.");
  boolean liberouVaga = i.getStatus() == StatusInscricao.CONFIRMADA;
  i.setStatus(StatusInscricao.CANCELADA); i.setAtualizadaEm(LocalDateTime.now()); inscricaoRepository.save(i);
  if (liberouVaga) promoverProximo(sessao);
  return InscricaoResponse.from(i);
 }

 @Transactional(readOnly = true)
 public List<InscricaoResponse> minhas(String email) {
  Usuario u=usuarioRepository.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
  return inscricaoRepository.findByUsuarioIdOrderByCriadaEmDesc(u.getId()).stream().filter(i -> i.getStatus()!=StatusInscricao.CANCELADA).map(InscricaoResponse::from).toList();
 }
 @Transactional(readOnly = true)
 public List<InscricaoResponse> listarEvento(Long eventoId) {
  return inscricaoRepository.listarPorEvento(eventoId).stream().map(InscricaoResponse::from).toList();
 }

 @Transactional(readOnly = true)
 public List<InscricaoResponse> listarSessao(Long sessaoId) {
  if (!sessaoRepository.existsById(sessaoId)) throw new ResourceNotFoundException("Sessão não encontrada");
  return inscricaoRepository.findBySessaoIdOrderByCriadaEmAsc(sessaoId).stream().map(InscricaoResponse::from).toList();
 }
 private void promoverProximo(Sessao sessao) {
  var fila=inscricaoRepository.fila(sessao.getId(), StatusInscricao.FILA_ESPERA);
  if (!fila.isEmpty()) { Inscricao proximo=fila.get(0); proximo.setStatus(StatusInscricao.CONFIRMADA); proximo.setAtualizadaEm(LocalDateTime.now()); inscricaoRepository.save(proximo); }
 }
}
