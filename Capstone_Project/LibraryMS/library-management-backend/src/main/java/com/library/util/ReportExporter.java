package com.library.util;

import com.library.service.ReportService.ReportTable;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFFont;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;

public final class ReportExporter {

    public static byte[] toExcel(ReportTable table) {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Report");
            XSSFFont bold = workbook.createFont();
            bold.setBold(true);
            CellStyle header = workbook.createCellStyle();
            header.setFont(bold);

            Row head = sheet.createRow(0);
            for (int c = 0; c < table.columns().size(); c++) {
                var cell = head.createCell(c);
                cell.setCellValue(table.columns().get(c));
                cell.setCellStyle(header);
                sheet.setColumnWidth(c, 22 * 256);
            }
            for (int r = 0; r < table.rows().size(); r++) {
                Row row = sheet.createRow(r + 1);
                List<String> values = table.rows().get(r);
                for (int c = 0; c < values.size(); c++) {
                    // Stored as text, so a value starting with "=" is never run as a formula.
                    row.createCell(c).setCellValue(values.get(c));
                }
            }
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public static byte[] toPdf(ReportTable table) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4.rotate(), 30, 30, 30, 30);
        PdfWriter.getInstance(document, out);
        document.open();
        document.add(new Paragraph(table.title(), FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14)));
        document.add(new Paragraph(" "));
        PdfPTable pdf = new PdfPTable(table.columns().size());
        pdf.setWidthPercentage(100);
        Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
        for (String column : table.columns()) {
            PdfPCell cell = new PdfPCell(new Phrase(column, headFont));
            cell.setBackgroundColor(new Color(15, 32, 66));
            cell.setPadding(5);
            pdf.addCell(cell);
        }
        pdf.setHeaderRows(1);
        Font body = FontFactory.getFont(FontFactory.HELVETICA, 8);
        table.rows().forEach(row -> row.forEach(value -> pdf.addCell(new Phrase(value, body))));
        document.add(pdf);
        if (table.rows().isEmpty()) {
            document.add(new Paragraph("No records.", body));
        }
        document.close();
        return out.toByteArray();
    }

    private ReportExporter() {}
}
