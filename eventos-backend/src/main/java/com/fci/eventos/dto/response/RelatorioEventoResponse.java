package com.fci.eventos.dto.response;

import java.util.List;

public record RelatorioEventoResponse(
        Long eventoId, String eventoTitulo,
        long totalInscricoes, long confirmadas, long emEspera, long canceladas,
        long presentes, long ausentes, double percentualPresenca,
        List<SessaoRelatorio> sessoes, List<ParticipanteRelatorio> participantes
) {
    public record SessaoRelatorio(Long sessaoId, String sessaoTitulo, long inscricoes,
                                  long confirmadas, long presentes, long ausentes) {}
    public record ParticipanteRelatorio(Long id, String nome, String email, String tipo, String funcao) {}
}
