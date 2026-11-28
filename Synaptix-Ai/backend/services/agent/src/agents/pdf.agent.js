
import { getModel } from "../config/llmModels.js";
import { getMemory } from "../config/memory.js";
import { searchTool } from "../config/tavily.js";

import PDFDocument from "pdfkit";
import axios from "axios";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { randomUUID } from "crypto";
import { createWriteStream } from "fs";

// ========================================
// 1. CONFIGURATION
// ========================================

const outputDir = path.resolve(
  process.cwd(),
  "public/generated"
);

const COLORS = {
  primary: "#2563EB",
  secondary: "#0EA5E9",
  dark: "#172554",
  heading: "#172033",
  text: "#475569",
  muted: "#64748B",
  light: "#EFF6FF",
  border: "#CBD5E1",
  white: "#FFFFFF",
};

// ========================================
// 2. JSON PARSER
// ========================================

const parseJSON = (content) => {
  const cleaned = content
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("AI returned invalid JSON.");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
};

// ========================================
// 3. IMAGE SEARCH
// ========================================

const searchPDFImage = async (query) => {
  try {
    if (!query) return null;

    const results = await searchTool.invoke({
      query,
    });

    const image = results.images?.[0];

    return typeof image === "string"
      ? image
      : image?.url || image?.image_url || null;

  } catch (error) {
    console.error("PDF IMAGE SEARCH ERROR:", error.message);
    return null;
  }
};

// ========================================
// 4. IMAGE DOWNLOAD
// ========================================

const downloadPDFImage = async (url) => {
  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:") {
      throw new Error("Only HTTPS image URLs are allowed.");
    }

    const response = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 15000,
      maxContentLength: 10 * 1024 * 1024,
      maxBodyLength: 10 * 1024 * 1024,
      maxRedirects: 3,
    });

    const contentType = response.headers["content-type"]
      ?.split(";")[0]
      .toLowerCase();

    const buffer = Buffer.from(response.data);

    let extension;

    if (
      contentType === "image/jpeg" &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8
    ) {
      extension = ".jpg";
    } else if (
      contentType === "image/png" &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )
    ) {
      extension = ".png";
    } else {
      throw new Error("Unsupported or invalid image.");
    }

    const imagePath = path.join(
      os.tmpdir(),
      `synaptix-${randomUUID()}${extension}`
    );

    await fs.writeFile(imagePath, buffer);

    return imagePath;

  } catch (error) {
    console.error("PDF IMAGE DOWNLOAD ERROR:", error.message);
    return null;
  }
};

// ========================================
// 5. DOCUMENT LAYOUT HELPERS
// ========================================

const PAGE = {
  left: 55,
  right: 55,
  top: 65,
  bottom: 65,
};

const getContentWidth = (doc) =>
  doc.page.width - PAGE.left - PAGE.right;

const checkSpace = (doc, state, height) => {
  const pageBottom = doc.page.height - PAGE.bottom;
  const pageCapacity = pageBottom - PAGE.top;

  const availableSpace = pageBottom - state.y;

  // If content fits on a fresh page but not
  // on the current page, start a new page.
  if (
    height <= pageCapacity &&
    height > availableSpace &&
    state.y > PAGE.top
  ) {
    doc.addPage();
    state.y = PAGE.top;
    doc.y = PAGE.top;
  }
};


const addSectionHeading = (doc, state, heading) => {
  checkSpace(doc, state, 65);

  doc
    .font("Helvetica-Bold")
    .fontSize(18)
    .fillColor(COLORS.heading)
    .text(heading || "Untitled Section", PAGE.left, state.y, {
      width: getContentWidth(doc),
    });

  state.y = doc.y + 10;

  doc
    .moveTo(PAGE.left, state.y)
    .lineTo(PAGE.left + 65, state.y)
    .lineWidth(3)
    .strokeColor(COLORS.primary)
    .stroke();

  state.y += 18;
};

const addParagraph = (doc, state, content) => {
  const text = String(content || "");
  const width = getContentWidth(doc);

  doc.font("Helvetica").fontSize(11);

  const height = doc.heightOfString(text, {
    width,
    lineGap: 5,
  });

  checkSpace(doc, state, height + 18);

  doc
    .fillColor(COLORS.text)
    .text(text, PAGE.left, state.y, {
      width,
      lineGap: 5,
      align: "justify",
    });

  state.y = doc.y + 14;
};

const addBulletList = (doc, state, items) => {
  if (!Array.isArray(items)) return;

  items.forEach((item) => {
    const text = String(item || "");
    const width = getContentWidth(doc) - 15;

    doc.font("Helvetica").fontSize(11);

    const height = doc.heightOfString(text, {
      width,
      lineGap: 4,
    });

    checkSpace(doc, state, height + 18);

    doc
      .font("Helvetica-Bold")
      .fillColor(COLORS.primary)
      .text("•", PAGE.left + 3, state.y);

    doc
      .font("Helvetica")
      .fillColor(COLORS.text)
      .text(text, PAGE.left + 18, state.y, {
        width,
        lineGap: 4,
      });

    state.y = Math.max(state.y, doc.y) + 10;
  });
};

// ========================================
// 6. TABLE RENDERER
// ========================================

const addTable = (doc, state, table) => {
  const headers = table?.headers || [];
  const rows = table?.rows || [];

  if (!headers.length) return;

  const width = getContentWidth(doc);
  const columnWidth = width / headers.length;
  const padding = 7;

  const drawRow = (cells, isHeader = false) => {
    const values = headers.map((_, index) =>
      String(cells[index] ?? "")
    );

    doc.font(isHeader ? "Helvetica-Bold" : "Helvetica")
      .fontSize(isHeader ? 9 : 9);

    const heights = values.map((value) =>
      doc.heightOfString(value, {
        width: columnWidth - padding * 2,
        lineGap: 2,
      })
    );

    const rowHeight = Math.max(
      32,
      ...heights.map((height) => height + padding * 2)
    );

    checkSpace(doc, state, rowHeight + 2);

    values.forEach((value, index) => {
      const x = PAGE.left + index * columnWidth;

      doc
        .rect(x, state.y, columnWidth, rowHeight)
        .fillAndStroke(
          isHeader ? COLORS.dark : COLORS.white,
          COLORS.border
        );

      doc
        .font(isHeader ? "Helvetica-Bold" : "Helvetica")
        .fontSize(9)
        .fillColor(isHeader ? COLORS.white : COLORS.text)
        .text(
          value,
          x + padding,
          state.y + padding,
          {
            width: columnWidth - padding * 2,
            height: rowHeight - padding * 2,
            lineGap: 2,
            ellipsis: true,
          }
        );
    });

    state.y += rowHeight;
  };

  drawRow(headers, true);

  rows.forEach((row) => {
    if (Array.isArray(row)) {
      drawRow(row);
    }
  });

  state.y += 20;
};

// ========================================
// 7. IMAGE RENDERER
// ========================================

const addImageBlock = async (
  doc,
  state,
  block,
  imagePaths
) => {
  const query = block.imageQuery || block.caption;

  const imageUrl = await searchPDFImage(query);

  if (!imageUrl) {
    if (block.caption) {
      addParagraph(doc, state, block.caption);
    }
    return;
  }

  const imagePath = await downloadPDFImage(imageUrl);

  if (!imagePath) return;

  imagePaths.push(imagePath);

  const imageHeight = 230;

  checkSpace(doc, state, imageHeight + 60);

  const width = Math.min(getContentWidth(doc), 430);

  doc.image(imagePath, PAGE.left, state.y, {
    fit: [width, imageHeight],
    align: "center",
    valign: "center",
  });

  state.y += imageHeight + 12;

  if (block.caption) {
    doc
      .font("Helvetica-Oblique")
      .fontSize(9)
      .fillColor(COLORS.muted)
      .text(block.caption, PAGE.left, state.y, {
        width,
        align: "center",
      });

    state.y = doc.y + 15;
  }
};

// ========================================
// 8. COVER PAGE
// ========================================

const createCoverPage = (doc, documentData) => {
  const width = doc.page.width;
  const height = doc.page.height;

  doc.rect(0, 0, width, height).fill(COLORS.dark);

  doc
    .rect(55, 105, 75, 5)
    .fill(COLORS.secondary);

  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(COLORS.secondary)
    .text("SYNAPTIX AI", 55, 75, {
      characterSpacing: 2,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(32)
    .fillColor(COLORS.white)
    .text(documentData.title || "Untitled Document", 55, 190, {
      width: width - 110,
      lineGap: 8,
    });

  doc.moveDown(1);

  doc
    .font("Helvetica")
    .fontSize(15)
    .fillColor("#CBD5E1")
    .text(documentData.subtitle || "", {
      width: width - 110,
      lineGap: 5,
    });

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor("#94A3B8")
    .text(
      `Generated on ${new Date().toLocaleDateString("en-IN")}`,
      55,
      height - 100
    );

  doc.addPage();
};

// ========================================
// 9. DOCUMENT RENDERER
// ========================================

const generatePDF = async (documentData) => {
  await fs.mkdir(outputDir, { recursive: true });

  const fileName = `document-${Date.now()}.pdf`;

  const filePath = path.join(outputDir, fileName);

  const imagePaths = [];

  const doc = new PDFDocument({
    size: "A4",
    margins: {
      top: PAGE.top,
      bottom: PAGE.bottom,
      left: PAGE.left,
      right: PAGE.right,
    },
    bufferPages: true,
    info: {
      Title: documentData.title || "Synaptix AI Document",
      Author: "Synaptix AI",
      Subject: documentData.subtitle || "Generated Document",
    },
  });

  const output = createWriteStream(filePath);

  const finished = new Promise((resolve, reject) => {
    output.on("finish", resolve);
    output.on("error", reject);
    doc.on("error", reject);
  });

  doc.pipe(output);

  try {
    createCoverPage(doc, documentData);

    const state = { y: PAGE.top };

    for (const section of documentData.sections || []) {
      addSectionHeading(doc, state, section.heading);

      for (const block of section.blocks || []) {
        switch (block.type) {
          case "paragraph":
            addParagraph(doc, state, block.content);
            break;

          case "list":
            addBulletList(doc, state, block.items);
            break;

          case "table":
            addTable(doc, state, block);
            break;

          case "image":
            await addImageBlock(
              doc,
              state,
              block,
              imagePaths
            );
            break;

          case "heading":
            addSectionHeading(doc, state, block.content);
            break;

          default:
            if (block.content) {
              addParagraph(doc, state, block.content);
            }
        }
      }

      state.y += 12;
    }

    // Add page numbers and headers after all content is rendered.
    const range = doc.bufferedPageRange();

    for (let index = range.start; index < range.start + range.count; index++) {
      doc.switchToPage(index);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;

      doc
        .moveTo(PAGE.left, pageHeight - 42)
        .lineTo(pageWidth - PAGE.right, pageHeight - 42)
        .lineWidth(0.5)
        .strokeColor(COLORS.border)
        .stroke();

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text("Generated by Synaptix AI", PAGE.left, pageHeight - 32);

      doc.text(
        `Page ${index + 1} of ${range.count}`,
        pageWidth - PAGE.right - 100,
        pageHeight - 32,
        {
          width: 100,
          align: "right",
        }
      );
    }

    doc.end();

    await finished;

    return fileName;

  } catch (error) {
    doc.destroy();
    throw error;

  } finally {
    await Promise.all(
      imagePaths.map((imagePath) =>
        fs.unlink(imagePath).catch(() => {})
      )
    );
  }
};

// ========================================
// 10. PDF AGENT
// ========================================

export const pdfAgent = async (state) => {
  try {
    const prompt = state.prompt?.trim();

    if (!prompt) {
      throw new Error("PDF prompt is required.");
    }

    const llm = getModel("pdf");

    const history = state.conversationId
      ? await getMemory(state.conversationId)
      : [];

    const historyText = Array.isArray(history)
      ? history.slice(-10).map((msg) =>
          `${msg.role}: ${msg.content}`
        ).join("\n")
      : "";

    const systemPrompt = `
You are Synaptix AI, a professional document writer.

Create structured, informative and professionally formatted PDF documents.

Return ONLY valid JSON. Do not use Markdown code fences.

Use this structure:

{
  "title": "Document title",
  "subtitle": "Document subtitle",
  "sections": [
    {
      "heading": "Introduction",
      "blocks": [
        {
          "type": "paragraph",
          "content": "Detailed explanation."
        },
        {
          "type": "list",
          "items": [
            "First point",
            "Second point"
          ]
        },
        {
          "type": "table",
          "headers": ["Feature", "Description"],
          "rows": [
            ["Feature A", "Description A"],
            ["Feature B", "Description B"]
          ]
        },
        {
          "type": "image",
          "imageQuery": "Relevant image search keywords",
          "caption": "Image caption"
        }
      ]
    }
  ]
}

SUPPORTED BLOCK TYPES:

1. paragraph
   - Include content.

2. heading
   - Include content.

3. list
   - Include items as an array.

4. table
   - Include headers and rows.

5. image
   - Include imageQuery and optional caption.
   - Never invent image URLs.

DOCUMENT RULES:

- Create useful, detailed documents.
- Use clear headings and subheadings.
- Use paragraphs for explanations.
- Use lists for key points.
- Use tables when comparisons or structured data are useful.
- Use relevant images when they add value.
- Do not invent facts or statistics.
- Avoid unnecessary repetition.
- Use professional and simple language.
- Return valid JSON only.
- Create at least two meaningful sections when appropriate.

Previous conversation:
${historyText}

User request:
${prompt}
`;

    const response = await llm.invoke(systemPrompt);

    const content =
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);

    const documentData = parseJSON(content);

    if (
      !documentData.title ||
      !Array.isArray(documentData.sections) ||
      documentData.sections.length === 0
    ) {
      throw new Error("Invalid PDF document structure.");
    }

    const fileName = await generatePDF(documentData);

    const baseUrl = (
      process.env.AGENT_PUBLIC_URL ||
      "http://localhost:8000"
    ).replace(/\/$/, "");

    const downloadUrl =
      `${baseUrl}/generated/${fileName}`;

    const aiResponse = `
## Your PDF is ready!

**${documentData.title}**

- Sections: ${documentData.sections.length}
- Format: PDF
- Generated by: Synaptix AI

[Download your PDF document](${downloadUrl})
`;

    return {
      ...state,
      aiResponse,
      fileUrl: downloadUrl,
      fileName,
      images: [],
    };

  } catch (error) {
    console.error("PDF AGENT ERROR:", error);
    throw error;
  }
};
