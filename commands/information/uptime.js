module.exports = {
    name: "uptime",
    aliases: ["runtime"],
    category: "information",
    code: async (ctx) => {
        try {
            const cmdText = "uptime -p";
            const duration = tools.msg.convertMsToDuration(Date.now() - ctx.me.readyAt);
            
            let text = `nekonyaww@nekoserver:~$ ${cmdText}\n` +
                `up ${duration}\n\n` +
                `nekonyaww@nekoserver:$`;

            await ctx.reply(`\`\`\`${text}\`\`\``);
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};