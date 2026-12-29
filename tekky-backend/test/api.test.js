// Needs an empty test database: set DATABASE_URL and run `npx prisma migrate deploy` first.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

process.env.JWT_SECRET = "only-for-tests";
const { default: app } = await import("../src/app.js");
const { default: prisma } = await import("../src/config/db.js");

let server, base, count = 0;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  server.close();
  await prisma.$disconnect();
});

async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

async function newUser() {
  const username = `user${Date.now()}${count++}`;
  const { data } = await call("POST", "/auth/register", {
    body: { name: "Test User", username, email: `${username}@example.com`, password: "a-test-password" },
  });
  return { token: data.accessToken, refreshToken: data.refreshToken, id: data.user.id, username };
}

test("public answers never hold passwords or emails", async () => {
  const user = await newUser();
  const post = (await call("POST", "/posts", { token: user.token, body: { content: "Hello" } })).data;
  await call("POST", `/comments/${post.id}`, { token: user.token, body: { content: "Hi" } });
  await call("POST", "/ideas", { token: user.token, body: { title: "Idea", description: "Text" } });
  for (const path of ["/posts", `/comments/${post.id}`, `/profile/${user.id}`, `/profile/${user.id}/posts`, "/ideas"]) {
    const { status, data } = await call("GET", path);
    assert.equal(status, 200, path);
    assert.doesNotMatch(JSON.stringify(data), /password|example\.com/, path);
  }
});

test("a taken username is refused", async () => {
  const { username } = await newUser();
  const again = await call("POST", "/auth/register", {
    body: { name: "Other", username, email: `other-${username}@example.com`, password: "a-test-password" },
  });
  assert.equal(again.status, 400);
});

test("the feed shows your own likes", async () => {
  const user = await newUser();
  const post = (await call("POST", "/posts", { token: user.token, body: { content: "Like me" } })).data;
  await call("POST", `/posts/${post.id}/like`, { token: user.token });
  const liked = async (token) => (await call("GET", "/posts", { token })).data.posts.find((p) => p.id === post.id).isLiked;
  assert.equal(await liked(user.token), true);
  assert.equal(await liked(), false);
});

test("only the author can delete a post", async () => {
  const [author, other] = [await newUser(), await newUser()];
  const post = (await call("POST", "/posts", { token: author.token, body: { content: "Mine" } })).data;
  await call("POST", `/comments/${post.id}`, { token: other.token, body: { content: "Nice" } });
  assert.equal((await call("DELETE", `/posts/${post.id}`, { token: other.token })).status, 403);
  assert.equal((await call("DELETE", `/posts/${post.id}`, { token: author.token })).status, 200);
});

test("the daily reward is given once, even for requests at the same moment", async () => {
  const { token } = await newUser();
  await Promise.all([1, 2, 3].map(() => call("POST", "/xp/claim-daily", { token })));
  const { data } = await call("GET", "/xp/me", { token });
  assert.deepEqual([data.xp, data.level], [5, 1]);
});

test("a refresh token works once", async () => {
  const { refreshToken } = await newUser();
  assert.equal((await call("POST", "/auth/refresh", { body: { refreshToken } })).status, 200);
  assert.equal((await call("POST", "/auth/refresh", { body: { refreshToken } })).status, 401);
});

test("login needs both fields and the right password", async () => {
  const { username } = await newUser();
  const login = async (body) => (await call("POST", "/auth/login", { body })).status;
  assert.equal(await login({ password: "a-test-password" }), 400);
  assert.equal(await login({ identifier: username, password: "wrong" }), 400);
  assert.equal(await login({ identifier: username, password: "a-test-password" }), 200);
});
