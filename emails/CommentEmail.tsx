import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Section,
  Text,
} from "@react-email/components";

/** Notifikasi komentar baru. React meng-escape semua isi → aman dari HTML injection. */
export function CommentEmail({
  name,
  content,
  avatarUrl,
  siteUrl,
}: {
  name: string;
  content: string;
  avatarUrl: string | null;
  siteUrl: string;
}) {
  const showAvatar = avatarUrl && avatarUrl.startsWith("https://");
  return (
    <Html lang="id">
      <Head />
      <Preview>{`Komentar baru dari ${name}`}</Preview>
      <Body
        style={{
          backgroundColor: "#05070f",
          fontFamily: "Helvetica, Arial, sans-serif",
          padding: "24px 0",
        }}
      >
        <Container
          style={{
            backgroundColor: "#0b1430",
            borderRadius: 16,
            padding: 32,
            maxWidth: 560,
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Text
            style={{
              color: "#60a5fa",
              fontSize: 12,
              letterSpacing: 3,
              margin: 0,
            }}
          >
            PORTFOLIO · KOMENTAR BARU
          </Text>
          <Heading
            style={{ color: "#ffffff", fontSize: 24, margin: "8px 0 20px" }}
          >
            Ada komentar baru 💬
          </Heading>
          <Section>
            {showAvatar && (
              <Img
                src={avatarUrl}
                width="48"
                height="48"
                alt=""
                style={{ borderRadius: 999, marginBottom: 12 }}
              />
            )}
            <Text style={label}>Nama</Text>
            <Text style={value}>{name}</Text>
            <Text style={label}>Komentar</Text>
            <Text
              style={{ ...value, whiteSpace: "pre-wrap", lineHeight: "1.6" }}
            >
              {content}
            </Text>
          </Section>
          <Hr
            style={{ borderColor: "rgba(255,255,255,0.1)", margin: "20px 0" }}
          />
          <Button
            href={`${siteUrl}/id#contact`}
            style={{
              backgroundColor: "#2f6bff",
              color: "#fff",
              borderRadius: 999,
              padding: "10px 20px",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Lihat di website
          </Button>
          <Text style={{ color: "#94a3b8", fontSize: 12, marginTop: 20 }}>
            Untuk menyembunyikan komentar: Supabase → Table Editor → comments →
            ubah is_hidden menjadi true.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const label = {
  color: "#94a3b8",
  fontSize: 12,
  margin: "0 0 2px",
  textTransform: "uppercase" as const,
  letterSpacing: 1,
};
const value = { color: "#ffffff", fontSize: 15, margin: "0 0 14px" };
