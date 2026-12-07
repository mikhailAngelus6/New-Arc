import { json, redirect } from "@remix-run/node";
import { Form, Link, useActionData } from "@remix-run/react";
import authStyles from "../auth.css?url";
import { createUserSession, getUserId, validateUser } from "../auth.server";

export const links = () => [{ rel: "stylesheet", href: authStyles }];

export async function loader({ request }) {
  if (await getUserId(request)) return redirect("/");
  return json({});
}

export async function action({ request }) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return json({ error: "Email and password are required." }, { status: 400 });
  const user = await validateUser(email, password);
  if (!user) return json({ error: "Email or password is incorrect." }, { status: 401 });
  const headers = await createUserSession(request, user.id);
  return redirect("/", { headers });
}

export function meta() {
  return [{ title: "Login - Day - 1" }];
}

export default function Login() {
  const actionData = useActionData();
  return (
    <main className="auth-page">
      <section className="auth-card">
        <img className="app-logo" src="/logo2-clear.png" width="214" height="67" alt="Day - 1 logo" />
        <h1>Welcome back</h1>
        <p>Sign in to continue your quests.</p>
        {actionData?.error && <p className="auth-error">{actionData.error}</p>}
        <Form method="post">
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <button type="submit">Login</button>
        </Form>
        <Link className="auth-link" to="/signup">Create an account</Link>
      </section>
    </main>
  );
}
