package com.fci.eventos.service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;

/** Gera um PDF simples sem dependências externas. */
public class PdfCertificadoService {
    public byte[] gerar(String nome, String evento, String participacao, String data) {
        String n = ascii(nome), e = ascii(evento), p = ascii(participacao), d = ascii(data);
        String stream = "BT /F1 28 Tf 85 500 Td (CERTIFICADO) Tj " +
                "/F1 14 Tf 0 -55 Td (Certificamos que) Tj /F1 24 Tf 0 -55 Td (" + esc(n) + ") Tj " +
                "/F1 14 Tf 0 -48 Td (participou como " + esc(p) + " no evento) Tj " +
                "0 -28 Td (" + esc(e) + ".) Tj 0 -55 Td (Emitido em " + esc(d) + ".) Tj " +
                "0 -90 Td (__________________________________) Tj 0 -20 Td (Organizacao do evento) Tj ET";
        String content = stream;
        String[] objects = new String[6];
        objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
        objects[2] = "<< /Type /Pages /Kids [3 0 R] /Count 1 >>";
        objects[3] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>";
        objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
        objects[5] = "<< /Length " + content.getBytes(StandardCharsets.ISO_8859_1).length + " >>\nstream\n" + content + "\nendstream";
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        write(out, "%PDF-1.4\n"); int[] offsets = new int[6];
        for (int i=1;i<=5;i++) { offsets[i]=out.size(); write(out, i+" 0 obj\n"+objects[i]+"\nendobj\n"); }
        int xref=out.size(); write(out,"xref\n0 6\n0000000000 65535 f \n");
        for(int i=1;i<=5;i++) write(out,String.format("%010d 00000 n \n",offsets[i]));
        write(out,"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF");
        return out.toByteArray();
    }
    private static String ascii(String s) { return Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD).replaceAll("\\p{M}", "").replaceAll("[^\\x20-\\x7E]", "?"); }
    private static String esc(String s) { return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)"); }
    private static void write(ByteArrayOutputStream out, String s) { out.writeBytes(s.getBytes(StandardCharsets.ISO_8859_1)); }
}
