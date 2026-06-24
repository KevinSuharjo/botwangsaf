module.exports = {
    name: "youtubesearch",
    aliases: ["youtube", "youtubes", "yt", "yts", "ytsearch"],
    category: "search",
    permissions: {
        coin: 10
    },
    code: async (ctx) => {
        const input = ctx.text;

        if (!input)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                tools.msg.generateCmdExample(ctx.used, "one last kiss - hikaru utada")
            );

        const isUrl = tools.cmd.isUrl(input);
        if (isUrl)
            return await ctx.reply(`Input is a URL. Please choose your format by replying or using the commands:\n\n` +
                `- Audio: ${ctx.used.prefix}ytmp3 ${input}\n` +
                `- Video: ${ctx.used.prefix}ytmp4 ${input}`);

        try {
            const apiUrl = tools.api.createUrl("delirius", "/search/ytsearch", {
                q: input
            });
            const result = (await axios.get(apiUrl)).data.data;

            const resultText = result.map(res =>
                `Title: ${res.title}\n` +
                `Channel: ${res.author.name}\n` +
                `Duration: ${res.duration}\n` +
                `URL: ${res.url}`
            ).join("\n\n");
            
            await ctx.reply(resultText.trim() || config.msg.notFound);
        } catch (error) {
            await tools.cmd.handleError(ctx, error, true);
        }
    }
};