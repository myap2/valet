import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EmailContactForm } from "./EmailContactForm";

it("validates details before offering an email draft", async () => {
  render(<EmailContactForm email="redrockvalet.requests@gmail.com" phone="+13852888065" />);
  fireEvent.submit(screen.getByRole("button", { name: "Prepare email" }).closest("form")!);
  expect(await screen.findByRole("link", { name: "Enter your name." })).toBeVisible();
  expect(screen.queryByRole("link", { name: "Open email app" })).not.toBeInTheDocument();
});

it("encodes a draft without extra recipients and never claims it was sent", async () => {
  const user = userEvent.setup();
  render(<EmailContactForm email="redrockvalet.requests@gmail.com" phone="+13852888065" />);
  await user.type(screen.getByLabelText(/^Name/), "José & Co");
  await user.type(screen.getByLabelText(/^Email/), "jose@example.com");
  await user.type(screen.getByLabelText(/^Phone/), "385-555-0100");
  await user.type(screen.getByLabelText(/^Message/), "Wedding & venue\ncc=unwanted@example.com");
  await user.click(screen.getByRole("button", { name: "Prepare email" }));
  const href = screen.getByRole("link", { name: "Open email app" }).getAttribute("href")!;
  const url = new URL(href);
  expect(url.pathname).toBe("redrockvalet.requests@gmail.com");
  expect([...url.searchParams.keys()]).toEqual(["subject", "body"]);
  expect(url.searchParams.get("body")).toContain("José & Co");
  expect(url.searchParams.get("body")).toContain("Wedding & venue\ncc=unwanted@example.com");
  expect(screen.getByText(/has not been sent/)).toBeVisible();
  expect((screen.getByLabelText("Email draft") as HTMLTextAreaElement).value).toContain("Wedding & venue");
  await user.click(screen.getByRole("button", { name: "Edit details" }));
  expect(screen.getByLabelText(/^Name/)).toHaveValue("José & Co");
});

it("cannot put inquiry details in a GET request before JavaScript hydrates", () => {
  const html = renderToStaticMarkup(<EmailContactForm email="redrockvalet.requests@gmail.com" phone="+13852888065" />);
  const page = new DOMParser().parseFromString(html, "text/html");
  const form = page.querySelector("form")!;
  const values = new FormData(form);
  expect([...values.keys()]).toEqual([]);
  expect(form.querySelector("button")?.disabled).toBe(true);
  expect(page.querySelector("noscript")?.textContent).toContain("email");
});
