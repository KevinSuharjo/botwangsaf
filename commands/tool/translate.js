module.exports = {
    name: "translate",
    aliases: ["tr"],
    category: "tool",
    permissions: {
        coin: 10
    },
    code: async (ctx) => {
        const langCode = ctx.args[0]?.length === 2 ? ctx.args[0] : "en";
        let input = ctx.args.slice(ctx.args[0]?.length === 2 ? 1 : 0).join(" ");
        if (!input && ctx.quoted?.body) input = ctx.quoted.body;

        if (!input)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                `${tools.msg.generateCmdExample(ctx.used, "en halo, dunia!")}\n` +
                tools.msg.generateNotes([
                    "Use a 2-letter language code, check the full list on Google. (e.g., en, id, ja, ar)"
                ])
            );

        try {
            const apiUrl = tools.api.createUrl("delirius", "/tools/translate", {
                text: input,
                language: langCode
            });
            const result = (await axios.get(apiUrl)).data.data;

            await ctx.reply(result);
        } catch (error) {
            await tools.cmd.handleError(ctx, error, true);
        }
    }
};