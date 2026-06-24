module.exports = {
    name: "afk",
    category: "profile",
    code: async (ctx) => {
        const input = ctx.text;

        try {
            const senderDb = ctx.db.user;
            senderDb.afk = {
                reason: input,
                timestamp: Date.now()
            };
            await senderDb.save();

            // Mengubah respons status AFK ke bahasa Inggris murni tanpa tools.msg.info
            await ctx.reply(`You are now AFK${input ? ` for: ${formatter.inlineCode(input)}` : " without any reason"}.`);
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};