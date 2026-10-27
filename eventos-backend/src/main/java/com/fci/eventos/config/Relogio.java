package com.fci.eventos.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * As datas são LocalDateTime sem fuso, cadastradas no horário local da instituição.
 * O servidor (Render) roda em UTC, então "agora" precisa ser calculado no mesmo fuso.
 */
@Component
public class Relogio {

    private final ZoneId zona;

    public Relogio(@Value("${app.timezone:America/Sao_Paulo}") String zona) {
        this.zona = ZoneId.of(zona);
    }

    public LocalDateTime agora() {
        return LocalDateTime.now(zona);
    }
}
