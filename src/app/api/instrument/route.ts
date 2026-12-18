import { NextRequest, NextResponse } from "next/server";
import { getActiveInstrument } from "@/lib/instrument";
import { checkDeviceEligibility } from "@/lib/device-lock";

export async function GET(req: NextRequest) {
  try {
    const [instrument, eligibility] = await Promise.all([
      getActiveInstrument(),
      checkDeviceEligibility(req),
    ]);
    return NextResponse.json(
      {
        ...instrument,
        deviceAllowed: eligibility.allowed,
        limitOnePerDevice: eligibility.limitEnabled,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("Failed to load instrument:", error);
    return NextResponse.json(
      { error: "تعذّر تحميل أداة الدراسة." },
      { status: 500 }
    );
  }
}
