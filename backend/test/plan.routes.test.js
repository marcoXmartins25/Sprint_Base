const test = require("node:test");
const assert = require("node:assert/strict");

const dbPath = require.resolve("../src/db");
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: { pool: { query: async () => ({ rows: [] }) } },
};

const { getPlanForUser, updatePlanForUser } = require("../src/planService");

test("getPlanForUser returns plan data from company", async () => {
  const queryFn = async () => ({
    rows: [
      {
        id: 10,
        email: "admin@example.com",
        name: "Admin",
        plan: "team",
        plan_expires_at: null,
        plan_updated_at: "2026-06-29T12:00:00.000Z",
      },
    ],
  });

  const result = await getPlanForUser(queryFn, 10);

  assert.deepEqual(result.user, {
    id: 10,
    email: "admin@example.com",
    name: "Admin",
    plan: "team",
    plan_expires_at: null,
    plan_updated_at: "2026-06-29T12:00:00.000Z",
  });
  assert.equal(result.limits.customBranding, true);
});

test("updatePlanForUser updates company plan and returns updated data", async () => {
  const queryFn = async (queryText, params) => {
    assert.match(queryText, /UPDATE companies c/);
    assert.deepEqual(params, ["pro", null, 99]);
    return {
      rows: [
        {
          id: 99,
          email: "owner@example.com",
          name: "Owner",
          plan: "pro",
          plan_expires_at: null,
          plan_updated_at: "2026-06-30T09:00:00.000Z",
        },
      ],
    };
  };

  const result = await updatePlanForUser(queryFn, 99, "pro", null);

  assert.equal(result.user.plan, "pro");
  assert.equal(result.limits.customBranding, false);
});
