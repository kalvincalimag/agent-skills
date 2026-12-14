// A record-web script: name a report, create it, and wait for the result.
// node <this skill>/engine/bin/demo.mjs record-web record.example.ts --out raw/app
// APP_URL points it at the app; the engine's tests point it at tests/fixtures/dummy-app.html.
export default async function ({ page, rec }) {
  await page.goto(process.env.APP_URL ?? "http://localhost:3000");
  await rec.pause(1.2);
  await rec.type(page.getByLabel("Report name"), "Quarterly sales", "Report name");
  await rec.pause(0.6);
  await rec.click(page.getByRole("button", { name: "New report" }), "New report");
  await rec.waitFor(page.getByRole("table", { name: "Report" }), "Report ready");
  await rec.pause(2.5);
}
