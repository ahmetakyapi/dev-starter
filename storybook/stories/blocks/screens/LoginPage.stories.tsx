import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { LoginScreen } from "./_login-page";
import { IN_TEST_RUNNER } from "../../_lib/testOnly";

const meta = {
  title: "Ekranlar/Giriş Sayfası",
  id: "sign-in-page",
  component: LoginScreen,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Tam ekran giriş ve kayıt: solda kart, üstte marka, altta yasal bağlantılar; geniş ekranda sağda taleplerin döndüğü ürün yörüngesi.",
      },
      story: { inline: false, height: "52rem" },
    },
  },
  args: { mode: "giris" },
  argTypes: { mode: { control: "inline-radio", options: ["giris", "kayit"] } },
} satisfies Meta<typeof LoginScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignIn: Story = { name: "Giriş" };

export const SignUp: Story = { name: "Kayıt", args: { mode: "kayit" } };

export const FailedSignIn: Story = {
  name: "Hatalı Giriş",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("E-posta"), "deniz@lidyatekstil.example");
    await userEvent.type(canvas.getByLabelText("Şifre"), "kisa");
    await userEvent.click(canvas.getByRole("button", { name: "Giriş Yap" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("E-posta ya da şifre hatalı.");
    if (!IN_TEST_RUNNER) return; // A visitor stops at the state the story is named after.
    await userEvent.click(canvas.getByRole("button", { name: /GitHub/ }));
    await expect(await canvas.findByText(/GitHub hesabınla/, {}, { timeout: 3000 })).toBeInTheDocument();
  },
};
