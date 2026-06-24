module.exports = {
    name: "mode",
    aliases: ["m"], // Fixed typo from 'alises' to 'aliases'
    category: "owner",
    permissions: {
        owner: true
    },
    code: async (ctx) => {
        const input = ctx.text;

        if (!input)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                `${tools.msg.generateCmdExample(ctx.used, "self")}\n` +
                `Type ${formatter.inlineCode(`${ctx.used.prefix + ctx.used.command} list`)} to view the available mode list.`
            );

        if (input.toLowerCase() === "list") {
            const listText = await tools.list.get("mode");
            return await ctx.reply(listText);
        }

        try {
            const botDb = ctx.db.bot;
            const targetMode = input.toLowerCase();

            switch (targetMode) {
                case "premium":
                case "group":
                case "private":
                case "public":
                case "self":
                    botDb.mode = targetMode;
                    await botDb.save();
                    break;
                default:
                    return await ctx.reply(`Mode "${input}" is invalid!`);
            }

            await ctx.reply(`Successfully changed system mode to ${targetMode}!`);
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};