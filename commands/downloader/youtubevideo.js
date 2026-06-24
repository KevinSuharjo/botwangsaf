const axios = require("axios");

module.exports = {
    name: "youtubevideo",
    aliases: ["ytmp4", "ytv", "ytvideo"],
    category: "downloader",
    permissions: {
        coin: 10
    },
    code: async (ctx) => {
        try {
            const flag = ctx.flag({
                document: {
                    type: "boolean",
                    short: "d",
                    default: false
                },
                resolution: {
                    type: "string",
                    short: "r",
                    default: "360"
                }
            });
            
            const url = flag.input || tools.cmd.extractUrlFromText(ctx.quoted?.body);
            if (!url) return;

            const isUrl = tools.cmd.isUrl(url);
            if (!isUrl) return;

            const apiUrl = tools.api.createUrl("alwayscodex", "/api/downloader/youtube2", {
                url,
                quality: ["360", "480", "720", "1080", "1440", "2160"].includes(flag.resolution) ? `${flag.resolution}p` : "720p"
            });
            const result = (await axios.get(apiUrl)).data.result;

            const document = flag.document;

            if (document) {
                await ctx.reply({
                    document: {
                        url: result.downloadUrl
                    },
                    fileName: `${result.title}.mp4`,
                    mimetype: "video/mp4"
                });
            } else {
                await ctx.reply({
                    video: {
                        url: result.downloadUrl
                    }
                });
            }

        } catch (error) {
            await tools.cmd.handleError(ctx, error, true);
        }
    }
};