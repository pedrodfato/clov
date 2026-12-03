import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sites de clientes carregam a assinatura daqui com integrity, que exige
  // CORS. Cada versão é um arquivo novo, então o cache pode ser eterno.
  headers() {
    return [
      {
        source: "/assinatura/:arquivo*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
