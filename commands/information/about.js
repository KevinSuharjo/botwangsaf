module.exports = {
    name: "about",
    aliases: ["bot", "infobot"],
    category: "information",
    code: async (ctx) => {
        try {
            const uptime = tools.msg.convertMsToDuration(Date.now() - ctx.me.readyAt);
            const totalUsers = ctx.db.users.totalEntries;

            const text = `nekonyaww@nekoserver:~$./menu.sh\n` +
                `Hi! I am a WhatsApp bot named ${config.bot.name}, I am a cat bot Meow~, owned by ${config.owner.name}. I am a simple bot, I am not perfect, so if anything is missing you can contact the owner, feel free to request features or report bugs, my owner will receive your messages!\n\n` +
                `- Bot: ${config.bot.name}\n` +
                `- Owner: ${config.owner.name}\n` +
                `- Uptime: ${uptime}\n` +
                `- Database: ${totalUsers} users\n` +
                `- Website: www.kepinsuharjo.dev\n` +
                `nekonyaww@nekoserver:~$`;

            // Dibungkus backtick triple agar font menjadi monospace ala terminal
            await ctx.reply(`\`\`\`${text}\`\`\``);
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};