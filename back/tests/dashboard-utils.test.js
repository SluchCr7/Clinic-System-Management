const {
  getReportDateRange,
  parseCairoDate,
} = require("../modules/Dashboard/dashboard.utils");

describe("Dashboard report date ranges", () => {
  test("uses the correct Cairo offset in winter and daylight-saving periods", () => {
    expect(parseCairoDate("2026-01-15").toISOString()).toBe(
      "2026-01-14T22:00:00.000Z"
    );
    expect(parseCairoDate("2026-07-15").toISOString()).toBe(
      "2026-07-14T21:00:00.000Z"
    );
  });

  test("rejects impossible dates and reversed custom ranges", () => {
    expect(() =>
      getReportDateRange({
        period: "custom",
        startDate: "2026-02-30",
        endDate: "2026-03-01",
      })
    ).toThrow("valid YYYY-MM-DD");

    expect(() =>
      getReportDateRange({
        period: "custom",
        startDate: "2026-03-02",
        endDate: "2026-03-01",
      })
    ).toThrow("before or equal");
  });

  test("returns Cairo-local day boundaries for custom dates", () => {
    const range = getReportDateRange({
      period: "custom",
      startDate: "2026-01-15",
      endDate: "2026-01-15",
    });

    expect(range.start.toISOString()).toBe("2026-01-14T22:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-01-15T21:59:59.999Z");
  });
});
