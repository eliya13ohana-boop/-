import * as XLSX from "xlsx";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isCoupleVerified } from "@/lib/coupleAuth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const event = await prisma.event.findUnique({ where: { accessToken: token } });
  if (!event) return new NextResponse("Not found", { status: 404 });
  if (!(await isCoupleVerified(token, event.accessPin))) {
    return NextResponse.redirect(new URL(`/couple/${token}/enter`, _request.url));
  }

  const exampleRows = [
    {
      "שם פרטי": "אבי וחנית",
      "שם משפחה": "כהן",
      "טלפון נייד": "0501234567",
      "כמות מוזמנים": 2,
      קבוצה: "משפחה קרובה",
    },
    {
      "שם פרטי": "רותי",
      "שם משפחה": "לוי",
      "טלפון נייד": "0522223344",
      "כמות מוזמנים": 1,
      קבוצה: "חברים",
    },
  ];

  const blankRow = {
    "שם פרטי": "",
    "שם משפחה": "",
    "טלפון נייד": "",
    "כמות מוזמנים": "",
    קבוצה: "",
  };
  const TOTAL_ROWS = 2000;
  const data = [
    ...exampleRows,
    ...Array.from({ length: TOTAL_ROWS - exampleRows.length }, () => blankRow),
  ];

  const ws = XLSX.utils.json_to_sheet(data);
  ws["!cols"] = [{ wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 14 }, { wch: 16 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "מוזמנים");
  // Right-to-left workbook so columns and text read naturally in Hebrew.
  wb.Workbook = { Views: [{ RTL: true }] };
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="guest-list-template.xlsx"',
    },
  });
}
