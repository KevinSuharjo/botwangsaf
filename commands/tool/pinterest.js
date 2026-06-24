module.exports = {
    name: "pinterest",
    aliases: ["pin"],
    category: "tool",
    permissions: {
        coin: 10
    },
    code: async (ctx) => {
        // Mendukung input dari teks utama maupun balasan pesan dengan mendeteksi kata kunci pemicu
        const isTrigger = ctx.text?.toLowerCase() === "ambil lagi" || ctx.text?.toLowerCase() === "next";
        const input = isTrigger ? ctx.quoted?.body?.match(/Query:\s*(.*)/)?.[1] : ctx.text;

        if (!input)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                tools.msg.generateCmdExample(ctx.used, "rei ayanami")
            );

        try {
            const apiUrl = tools.api.createUrl("delirius", "/search/pinterest", {
                text: input
            });
            const result = tools.cmd.getRandomElement((await axios.get(apiUrl)).data.results);

            await ctx.reply({
                image: {
                    url: result
                },
                caption: `Query: ${input}\n\nReply this message with "Ambil lagi" or "Next" to get another image.`
            });
        } catch (error) {
            await tools.cmd.handleError(ctx, error, true);
        }
    }
};