
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

const supabasePublic = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function POST(request: Request) {
  try {
    const { action, fullName, phone, password } = await request.json();

    const cleanPhone = String(phone || "").replace(/\D/g, "");

    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const accountEmail = `91${cleanPhone}@accounts.muskcrave.com`;

    if (action === "signup") {
      const name = String(fullName || "").trim();

      if (!name || name.length > 100) {
        return NextResponse.json(
          { error: "Please enter a valid full name." },
          { status: 400 }
        );
      }

      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: accountEmail,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: name,
          phone: `+91${cleanPhone}`,
        },
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: "Account could not be created. This mobile number may already be registered." },
          { status: 400 }
        );
      }

      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .upsert({
          id: data.user.id,
          full_name: name,
          phone: `+91${cleanPhone}`,
          updated_at: new Date().toISOString(),
        });

      if (profileError) {
        await supabaseAdmin.auth.admin.deleteUser(data.user.id);

        return NextResponse.json(
          { error: "Account could not be completed. Please try again." },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true });
    }

    if (action === "login") {
      const { data, error } =
        await supabasePublic.auth.signInWithPassword({
          email: accountEmail,
          password,
        });

      if (error || !data.session) {
        return NextResponse.json(
          { error: "Mobile number or password is incorrect." },
          { status: 401 }
        );
      }

      return NextResponse.json({
        success: true,
        session: data.session,
      });
    }

    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
