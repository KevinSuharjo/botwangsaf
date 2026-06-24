module.exports = {
    name: "banuser",
    aliases: ["ban", "bu"],
    category: "owner",
    permissions: {
        owner: true
    },
    code: async (ctx) => {
        const target = await ctx.target();

        if (!target.jid)
            return await ctx.reply({
                text: `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                    `${tools.msg.generateCmdExample(ctx.used, "@6281234567891 -s")}\n` +
                    `${tools.msg.generateNotes(["Reply/quote a message to target the sender of that message."])}\n` +
                    tools.msg.generatesFlagInfo({
                        "-s": "Silent mode, does not notify the target account"
                    }),
                mentions: ["6281234567891@s.whatsapp.net"]
            });

        try {
            const targetDb = ctx.getDb("users", target.jid);
            targetDb.banned = true;
            await targetDb.save();

            const flag = ctx.flag({
                silent: {
                    type: "boolean",
                    short: "s",
                    default: false
                }
            });
            const silent = flag?.silent;
            
            // Mengirim notifikasi ke target dengan teks murni tanpa format miring
            if (!silent && !config.system.restrict) {
                await ctx.sendMessage(target.jid, { text: "You have been banned by the owner!" });
            }

            // Mengirim respons sukses teks murni biasa agar tegak
            await ctx.reply("Successfully banned the user!");
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};