const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-key-for-business-isolation-123456789";
const app = require("../server");
const Employee = require("../models/Employee");
const Business = require("../models/Business");
const Availability = require("../models/Availability");
const ShiftAssignment = require("../models/ShiftAssignment");
const crypto = require("node:crypto");

test("managers only see and invite accounts in their own business", async () => {
  const businessA = "aaaaaaaaaaaaaaaaaaaaaaaa";
  const businessB = "bbbbbbbbbbbbbbbbbbbbbbbb";
  const managerA = "111111111111111111111111";
  const managerB = "222222222222222222222222";
  const workerA = "333333333333333333333333";
  const workerB = "444444444444444444444444";
  const members = [
    { _id: managerA, business: { _id: businessA, name: "North" }, role: "manager", isActive: true, name: "North manager" },
    { _id: managerB, business: { _id: businessB, name: "South" }, role: "manager", isActive: true, name: "South manager" },
    { _id: workerA, business: businessA, role: "employee", isActive: true, name: "North worker" },
    { _id: workerB, business: businessB, role: "employee", isActive: true, name: "South worker" },
  ];
  const original = { findById: Employee.findById, find: Employee.find, findOne: Employee.findOne, availabilityFind: Availability.find, shiftFind: ShiftAssignment.find };
  Employee.findById = (id) => ({ populate: async () => members.find((member) => member._id === id) });
  Employee.find = (filter) => ({
    select: () => ({ sort: async () => members.filter((member) => String(member.business?._id || member.business) === String(filter.business))
      .map((member) => ({ ...member, toJSON: () => ({ ...member }) })) }),
  });
  Employee.findOne = (filter) => {
    const member = members.find((item) => item._id === String(filter._id) && String(item.business?._id || item.business) === String(filter.business));
    return { then: (resolve, reject) => Promise.resolve(member).then(resolve, reject), select: async () => member };
  };
  const records = [{ _id: "a", business: businessA }, { _id: "b", business: businessB }];
  Availability.find = (filter) => ({
    populate: () => ({ sort: async () => records.filter((row) => !filter.business || String(row.business) === String(filter.business)) }),
  });
  ShiftAssignment.find = (filter) => {
    const query = {
      populate: () => query,
      sort: async () => records.filter((row) => (!filter.business || String(row.business) === String(filter.business)) && filter.weekStart === "2026-11-23"),
    };
    return query;
  };
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const requestAs = (id, path, options = {}) => fetch(base + path, {
    ...options,
    headers: { Authorization: `Bearer ${jwt.sign({ sub: id }, process.env.JWT_SECRET)}` },
  });

  try {
    const north = await requestAs(managerA, "/api/employees");
    assert.equal(north.status, 200);
    assert.deepEqual((await north.json()).map((item) => item._id).sort(), [managerA, workerA].sort());
    const south = await requestAs(managerB, "/api/employees");
    assert.deepEqual((await south.json()).map((item) => item._id).sort(), [managerB, workerB].sort());
    const otherProfile = await requestAs(managerA, `/api/employees/${workerB}`);
    assert.equal(otherProfile.status, 404);
    const otherInvite = await requestAs(managerA, `/api/employees/${workerB}/invite`, { method: "POST" });
    assert.equal(otherInvite.status, 404);
    const availability = await requestAs(managerA, "/api/availability");
    assert.deepEqual((await availability.json()).map((item) => item._id), ["a"]);
    const schedule = await requestAs(managerB, "/api/shifts?weekStart=2026-11-23");
    assert.deepEqual((await schedule.json()).map((item) => item._id), ["b"]);
  } finally {
    Employee.findById = original.findById;
    Employee.find = original.find;
    Employee.findOne = original.findOne;
    Availability.find = original.availabilityFind;
    ShiftAssignment.find = original.shiftFind;
    await new Promise((resolve) => server.close(resolve));
  }
});

test("a one-time invitation joins only its assigned account and cannot be reused", async () => {
  const code = "a-test-invitation-with-enough-entropy-for-this-test";
  const account = {
    _id: "333333333333333333333333",
    business: { _id: "aaaaaaaaaaaaaaaaaaaaaaaa", name: "North" },
    name: "North worker",
    email: "worker@north.example",
    role: "employee",
    isActive: true,
    inviteCodeHash: crypto.createHash("sha256").update(code).digest("hex"),
    inviteExpiresAt: new Date(Date.now() + 60000),
    async save() {},
    async populate() { return this; },
    toJSON() { return { _id: this._id, business: this.business, name: this.name, email: this.email, role: this.role }; },
  };
  const original = Employee.findOne;
  Employee.findOne = ({ email }) => ({ select: async () => email === account.email ? account : null });
  const server = app.listen(0);
  const endpoint = `http://127.0.0.1:${server.address().port}/api/auth/register`;
  const register = (email, inviteCode) => fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "New worker", email, password: "a-long-worker-password", inviteCode }),
  });
  try {
    assert.equal((await register("outsider@example.com", code)).status, 400);
    assert.equal((await register(account.email, "wrong-code")).status, 400);
    const joined = await register(account.email, code);
    assert.equal(joined.status, 201);
    const body = await joined.json();
    assert.equal(body.user.business.name, "North");
    assert.equal(body.user.role, "employee");
    assert.equal(account.inviteCodeHash, undefined);
    assert.equal((await register(account.email, code)).status, 400);
  } finally {
    Employee.findOne = original;
    await new Promise((resolve) => server.close(resolve));
  }
});

test("business signup creates its first manager inside the new workspace", async () => {
  const original = { exists: Employee.exists, create: Employee.create, businessCreate: Business.create, businessDelete: Business.deleteOne };
  const businessId = "cccccccccccccccccccccccc";
  let created;
  Business.create = async ({ name }) => ({ _id: businessId, name });
  Business.deleteOne = async () => { throw new Error("Should not delete a successful signup"); };
  Employee.exists = async () => false;
  Employee.create = async (input) => {
    created = input;
    return {
      _id: "555555555555555555555555", ...input,
      async populate() { this.business = { _id: businessId, name: "Orchard Bakery" }; return this; },
      toJSON() { return { _id: this._id, name: this.name, email: this.email, role: this.role, business: this.business }; },
    };
  };
  const server = app.listen(0);
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/register`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Owner", email: "owner@bakery.example", password: "a-long-owner-password", businessName: "Orchard Bakery", role: "employee" }),
    });
    assert.equal(response.status, 201);
    assert.equal(created.role, "manager");
    assert.equal(String(created.business), businessId);
    assert.equal((await response.json()).user.business.name, "Orchard Bakery");
  } finally {
    Employee.exists = original.exists;
    Employee.create = original.create;
    Business.create = original.businessCreate;
    Business.deleteOne = original.businessDelete;
    await new Promise((resolve) => server.close(resolve));
  }
});
