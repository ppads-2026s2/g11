package com.fci.eventos.dto.response;

import java.util.List;

public record RelatorioEventoResponse(
        Long eventoId, String eventoTitulo,
        long totalInscricoes, long confirmadas, long emEspera, long canceladas,
        long presentes, long ausentes, double percentualPresenca,
        /* Sprint 4: participação além dos inscritos */
        long presentesSemInscricao, long participantesEad, long totalParticipantes, long materiaisPublicados,
        List<SessaoRelatorio> sessoes, List<ParticipanteRelatorio> participantes
) {
    public record SessaoRelatorio(Long sessaoId, String sessaoTitulo, long inscricoes,
                                  long confirmadas, long presentes, long ausentes,
                                  long semInscricao, long ead, long totalParticipantes) {}
    public record ParticipanteRelatorio(Long id, String nome, String email, String tipo, String funcao) {}
}
