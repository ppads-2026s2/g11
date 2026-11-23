package com.fci.eventos.service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Gera o certificado em PDF (A4 paisagem) sem dependências externas. Usa as fontes padrão
 * Helvetica com codificação WinAnsi, o que mantém os acentos do português.
 */
public class PdfCertificadoService {

    private static final float LARGURA = 842, ALTURA = 595, LARGURA_TEXTO = 660;

    /** Larguras (em milésimos do corpo) da Helvetica e Helvetica-Bold para os caracteres 32..126. */
    private static final int[] HELVETICA = {
            278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
            556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778,
            722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
            278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
            556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584};
    private static final int[] HELVETICA_BOLD = {
            278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
            556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778,
            722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333,
            278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
            611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584};

    /** Caracteres tipográficos fora do Latin-1 que existem na WinAnsiEncoding. */
    private static final Map<Character, Integer> WIN_ANSI = Map.of(
            '\u2018', 0x91, '\u2019', 0x92, '\u201C', 0x93, '\u201D', 0x94,
            '\u2013', 0x96, '\u2014', 0x97, '\u2022', 0x95, '\u2026', 0x85);

    /**
     * @param nome       nome do certificado (em destaque)
     * @param texto      parágrafo principal (quebrado automaticamente em linhas)
     * @param localData  ex.: "São Paulo, 23 de novembro de 2026."
     */
    public byte[] gerar(String nome, String texto, String localData) {
        StringBuilder c = new StringBuilder();
        // Molduras
        c.append("0.09 0.25 0.20 RG 3 w 28 28 786 539 re S 0.6 w 40 40 762 515 re S\n");
        c.append("0.09 0.25 0.20 rg\n");
        centralizado(c, "F2", 32, 465, "CERTIFICADO", HELVETICA_BOLD);
        c.append("0 0 0 rg\n");
        centralizado(c, "F1", 14, 415, "Certificamos que", HELVETICA);
        centralizado(c, "F2", 24, 375, nome, HELVETICA_BOLD);

        float y = 335;
        for (String linha : quebrar(texto, 14, HELVETICA)) {
            centralizado(c, "F1", 14, y, linha, HELVETICA);
            y -= 21;
        }

        centralizado(c, "F1", 12, 165, localData, HELVETICA);
        c.append("0.4 w 291 118 m 551 118 l S\n");
        centralizado(c, "F1", 11, 100, "Organização do evento", HELVETICA);
        centralizado(c, "F1", 9, 60, "Universidade Presbiteriana Mackenzie · Faculdade de Computação e Informática", HELVETICA);

        byte[] conteudo = winAnsi(c.toString());
        List<byte[]> objetos = new ArrayList<>();
        objetos.add(bytes("<< /Type /Catalog /Pages 2 0 R >>"));
        objetos.add(bytes("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
        objetos.add(bytes("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + (int) LARGURA + " " + (int) ALTURA + "] "
                + "/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>"));
        objetos.add(bytes("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"));
        objetos.add(bytes("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"));
        ByteArrayOutputStream stream = new ByteArrayOutputStream();
        stream.writeBytes(bytes("<< /Length " + conteudo.length + " >>\nstream\n"));
        stream.writeBytes(conteudo);
        stream.writeBytes(bytes("\nendstream"));
        objetos.add(stream.toByteArray());

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.writeBytes(bytes("%PDF-1.4\n"));
        int[] offsets = new int[objetos.size() + 1];
        for (int i = 0; i < objetos.size(); i++) {
            offsets[i + 1] = out.size();
            out.writeBytes(bytes((i + 1) + " 0 obj\n"));
            out.writeBytes(objetos.get(i));
            out.writeBytes(bytes("\nendobj\n"));
        }
        int xref = out.size();
        out.writeBytes(bytes("xref\n0 " + (objetos.size() + 1) + "\n0000000000 65535 f \n"));
        for (int i = 1; i <= objetos.size(); i++) {
            out.writeBytes(bytes(String.format("%010d 00000 n \n", offsets[i])));
        }
        out.writeBytes(bytes("trailer\n<< /Size " + (objetos.size() + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF"));
        return out.toByteArray();
    }

    private void centralizado(StringBuilder c, String fonte, float tamanho, float y, String texto, int[] larguras) {
        float x = (LARGURA - largura(texto, tamanho, larguras)) / 2;
        c.append(String.format(java.util.Locale.ROOT, "BT /%s %.1f Tf %.2f %.2f Td (%s) Tj ET%n",
                fonte, tamanho, x, y, escapar(texto)));
    }

    private List<String> quebrar(String texto, float tamanho, int[] larguras) {
        List<String> linhas = new ArrayList<>();
        StringBuilder atual = new StringBuilder();
        for (String palavra : texto.split("\\s+")) {
            String tentativa = atual.isEmpty() ? palavra : atual + " " + palavra;
            if (largura(tentativa, tamanho, larguras) > LARGURA_TEXTO && !atual.isEmpty()) {
                linhas.add(atual.toString());
                atual = new StringBuilder(palavra);
            } else {
                atual = new StringBuilder(tentativa);
            }
        }
        if (!atual.isEmpty()) linhas.add(atual.toString());
        return linhas;
    }

    private float largura(String texto, float tamanho, int[] larguras) {
        float total = 0;
        for (char ch : texto.toCharArray()) {
            char base = Normalizer.normalize(String.valueOf(ch), Normalizer.Form.NFD).charAt(0);
            total += (base >= 32 && base <= 126) ? larguras[base - 32] : 556;
        }
        return total * tamanho / 1000f;
    }

    private static String escapar(String s) {
        return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)");
    }

    /** Converte para WinAnsi (Latin-1 + aspas/travessões tipográficos). */
    private static byte[] winAnsi(String s) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        for (char ch : s.toCharArray()) {
            Integer especial = WIN_ANSI.get(ch);
            if (especial != null) out.write(especial);
            else out.write(ch <= 0xFF ? ch : '?');
        }
        return out.toByteArray();
    }

    private static byte[] bytes(String s) {
        return s.getBytes(StandardCharsets.ISO_8859_1);
    }
}
