import { json, redirect } from "@remix-run/node";
import { Form, Link, useActionData } from "@remix-run/react";
import authStyles from "../auth.css?url";
import { createUser, createUserSession, getUserId } from "../auth.server";

export const links = () => [{ rel: "stylesheet", href: authStyles }];

export async function loader({ request }) {
  if (await getUserId(request)) return redirect("/");
  return json({});
}

export async function action({ request }) {
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!name || !email || !password) return json({ error: "Name, email, and password are required." }, { status: 400 });
  if (password.length < 8) return json({ error: "Password must be at least 8 characters." }, { status: 400 });
  try {
    const user = await createUser({ name, email, password });
    const headers = await createUserSession(request, user.id);
    return redirect("/", { headers });
  } catch (error) {
    if (String(error?.code) === "23505") return json({ error: "An account with this email already exists." }, { status: 409 });
    throw error;
  }
}

export function meta() {
  return [{ title: "Sign Up - Day - 1" }];
}

export default function Signup() {
  const actionData = useActionData();
  return (
    <main className="auth-page">
      <section className="auth-card">
        <img className="app-logo" src="/logo2-clear.png" width="214" height="67" alt="Day - 1 logo" />
        <h1>Create account</h1>
        <p>Start tracking your daily quests.</p>
        {actionData?.error && <p className="auth-error">{actionData.error}</p>}
        <Form method="post">
          <label>Name<input name="name" autoComplete="name" required /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
          <button type="submit">Sign up</button>
        </Form>
        <Link className="auth-link" to="/login">Already have an account? Login</Link>
      </section>
    </main>
  );
}
