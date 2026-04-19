import { expect, test } from "vitest";
import { serverListenOptions } from "../listen-options";

test("binds the local-first API to loopback by default", () => {
  expect(serverListenOptions).toEqual({
    host: "127.0.0.1",
    port: 3001,
  });
});
