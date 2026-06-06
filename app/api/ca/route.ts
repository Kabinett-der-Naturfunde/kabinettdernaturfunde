import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { url, method, token, body } = await req.json() as {
    url: string;
    method: string;
    token?: string;
    body?: object;
  };

  try {
    const res = await fetch(url, {
      method: method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { authToken: token } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: "Proxy request failed", detail: String(err) },
      { status: 500 }
    );
  }
}