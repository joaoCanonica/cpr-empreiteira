import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { caminhoWebp, larguras, publicaveis } from '../../lib/fotos.ts';

export const getStaticPaths = (() =>
  publicaveis().flatMap((f) =>
    larguras(f).map((largura) => ({
      params: { foto: caminhoWebp(f, largura) },
      props: { arquivo: f.arquivo, largura },
    })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute<{ arquivo: string; largura: number }> = async ({ props }) => {
  const webp = await sharp(`public/${props.arquivo}`).resize(props.largura).webp({ quality: 68, effort: 6, smartSubsample: true }).toBuffer();
  return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp' } });
};
