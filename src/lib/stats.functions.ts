import { createServerFn } from "@tanstack/react-start";

const YT_CHANNEL_ID = "UCgpme_m9-V4GYzAl3MkSoKA";
const TWITCH_LOGIN = "Gabsffz";
const DISCORD_INVITE = "R8RH4wnpXp";

export const getYouTubeStats = createServerFn({ method: "GET" }).handler(async () => {
  // Use import.meta.env for Vite or similar, or pass as parameter if required by your environment
  const key = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!key) return { subscribers: null, views: null, error: "missing key" };
  try {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${YT_CHANNEL_ID}&key=${key}`,
    );
    if (!res.ok) return { subscribers: null, views: null, error: `yt ${res.status}` };
    const json = (await res.json()) as {
      items?: Array<{
        statistics?: { subscriberCount?: string; viewCount?: string };
        snippet?: { title?: string; thumbnails?: { default?: { url?: string } } };
      }>;
    };
    const item = json.items?.[0];
    return {
      subscribers: item?.statistics?.subscriberCount
        ? Number(item.statistics.subscriberCount)
        : null,
      views: item?.statistics?.viewCount ? Number(item.statistics.viewCount) : null,
      title: item?.snippet?.title ?? null,
      avatar: item?.snippet?.thumbnails?.default?.url ?? null,
      error: null as string | null,
    };
  } catch (e) {
    return { subscribers: null, views: null, error: String(e) };
  }
});

export const getDiscordStats = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const res = await fetch(
      `https://discord.com/api/v10/invites/${DISCORD_INVITE}?with_counts=true&with_expiration=false`,
    );
    if (!res.ok) return { members: null, online: null, error: `discord ${res.status}` };
    const json = (await res.json()) as {
      approximate_member_count?: number;
      approximate_presence_count?: number;
      guild?: { name?: string; icon?: string; id?: string };
    };
    const icon =
      json.guild?.icon && json.guild?.id
        ? `https://cdn.discordapp.com/icons/${json.guild.id}/${json.guild.icon}.png`
        : null;
    return {
      members: json.approximate_member_count ?? null,
      online: json.approximate_presence_count ?? null,
      name: json.guild?.name ?? null,
      icon,
      error: null as string | null,
    };
  } catch (e) {
    return { members: null, online: null, error: String(e) };
  }
});

export const getTwitchVods = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const res = await fetch("https://gql.twitch.tv/gql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Client-ID": "kimne78kx3ncx6brgo4mv6wki5h1ko",
      },
      body: JSON.stringify([
        {
          operationName: "FilterableVideoTower_Videos",
          variables: {
            limit: 30,
            channelOwnerLogin: TWITCH_LOGIN.toLowerCase(),
            broadcastType: "ARCHIVE",
            videoSort: "TIME",
          },
          extensions: {
            persistedQuery: {
              version: 1,
              sha256Hash: "a937f1d22e269e39a03b509f65a7490f9fc247d7f83d6ac1421523e3b68042cb",
            },
          },
        },
      ]),
    });
    if (!res.ok)
      return {
        vods: [] as Array<{ id: string; title: string; preview: string | null; createdAt: string }>,
        error: `twitch ${res.status}`,
      };
    const json = (await res.json()) as Array<{
      data?: {
        user?: {
          videos?: {
            edges?: Array<{
              node?: {
                id?: string;
                title?: string;
                publishedAt?: string;
                previewThumbnailURL?: string;
              };
            }>;
          };
        };
      };
    }>;
    const edges = json?.[0]?.data?.user?.videos?.edges ?? [];
    const vods = edges
      .map((e) => e.node)
      .filter((n): n is NonNullable<typeof n> => !!n?.id)
      .map((n) => ({
        id: n.id!,
        title: n.title ?? "",
        preview: n.previewThumbnailURL ?? null,
        createdAt: n.publishedAt ?? "",
      }));
    return { vods, error: null as string | null };
  } catch (e) {
    return { vods: [], error: String(e) };
  }
});

export const getTwitchStatus = createServerFn({ method: "GET" }).handler(async () => {
  // Public Twitch GQL endpoint used by their own site (no auth).
  try {
    const res = await fetch("https://gql.twitch.tv/gql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Client-ID": "kimne78kx3ncx6brgo4mv6wki5h1ko",
      },
      body: JSON.stringify([
        {
          operationName: "UseLive",
          variables: { channelLogin: TWITCH_LOGIN.toLowerCase() },
          extensions: {
            persistedQuery: {
              version: 1,
              sha256Hash: "639d5f11bfb8bf3053b424d9ef650d04c4ebb7d94711d644afb08fe9a0fad5d9",
            },
          },
        },
      ]),
    });
    if (!res.ok) return { live: false, error: `twitch ${res.status}` };
    const json = (await res.json()) as Array<{
      data?: { user?: { stream?: { id?: string; createdAt?: string } | null } };
    }>;
    const stream = json?.[0]?.data?.user?.stream;
    return {
      live: !!stream,
      startedAt: stream?.createdAt ?? null,
      login: TWITCH_LOGIN,
      error: null as string | null,
    };
  } catch (e) {
    return { live: false, error: String(e) };
  }
});
