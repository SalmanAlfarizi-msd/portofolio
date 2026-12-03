import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";

/** Template email pesan kontak. React meng-escape semua isi → aman dari HTML injection. */
export function ContactEmail({ name, email, message }: { name: string; email: string; message: string }) {
  return (
    <Html lang="id">
      <Head />
      <Preview>{`Pesan baru dari ${name}`}</Preview>
      <Body style={{ backgroundColor: "#05070f", fontFamily: "Helvetica, Arial, sans-serif", padding: "24px 0" }}>
        <Container
          style={{
            backgroundColor: "#0b1430",
            borderRadius: 16,
            padding: 32,
            maxWidth: 560,
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Text style={{ color: "#60a5fa", fontSize: 12, letterSpacing: 3, margin: 0 }}>PORTFOLIO · CONTACT FORM</Text>
          <Heading style={{ color: "#ffffff", fontSize: 24, margin: "8px 0 20px" }}>Pesan baru masuk 📬</Heading>
          <Section>
            <Text style={label}>Nama</Text>
            <Text style={value}>{name}</Text>
            <Text style={label}>Email</Text>
            <Text style={value}>{email}</Text>
          </Section>
          <Hr style={{ borderColor: "rgba(255,255,255,0.1)", margin: "20px 0" }} />
          <Text style={label}>Pesan</Text>
          <Text style={{ ...value, whiteSpace: "pre-wrap", lineHeight: "1.6" }}>{message}</Text>
          <Hr style={{ borderColor: "rgba(255,255,255,0.1)", margin: "20px 0" }} />
          <Text style={{ color: "#94a3b8", fontSize: 12, margin: 0 }}>
            Klik &quot;Reply&quot; di email ini untuk langsung membalas ke {email}.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const label = { color: "#94a3b8", fontSize: 12, margin: "0 0 2px", textTransform: "uppercase" as const, letterSpacing: 1 };
const value = { color: "#ffffff", fontSize: 15, margin: "0 0 14px" };
