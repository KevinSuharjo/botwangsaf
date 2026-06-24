module.exports = {
    name: "broadcastgcsw",
    aliases: ["bcgcsw", "bcswgc"],
    category: "owner",
    permissions: {
        owner: true
    },
    code: async (ctx) => {
        const input = ctx.text || ctx.quoted?.body;

        const [checkMedia, checkQuotedMedia] = [
            tools.cmd.checkMedia(ctx.msg.messageType, ["image", "video"]),
            tools.cmd.checkQuotedMedia(ctx.quoted?.messageType, ["image", "video"])
        ];

        const type = checkMedia || checkQuotedMedia;

        if (!input && !type)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                `${tools.msg.generateCmdExample(ctx.used, "hello, world!")}\n` +
                `Note: Use ${formatter.inlineCode("blacklist")} to add/remove the current group from the broadcast blacklist.`
            );

        const botDb = ctx.db.bot;
        let blacklist = botDb?.blacklistBroadcast || [];

        if (ctx.args[0]?.toLowerCase() === "blacklist" && ctx.isGroup()) {
            const groupIndex = blacklist.indexOf(ctx.id);
            if (groupIndex > -1) {
                blacklist.splice(groupIndex, 1);
                botDb.blacklistBroadcast = blacklist;
                await botDb.save();
                return await ctx.reply("This group has been removed from the broadcast blacklist.");
            } else {
                blacklist.push(ctx.id);
                botDb.blacklistBroadcast = blacklist;
                await botDb.save();
                return await ctx.reply("This group has been added to the broadcast blacklist.");
            }
        }

        try {
            const groupJids = Object.values(await ctx.core.groupFetchAllParticipating())
                .filter(group => !blacklist.includes(group.id) && !group.announce && !group.isCommunity && !group.isCommunityAnnounce)
                .map(group => group.id);
                
            let content;
            if (["image", "video"].includes(type)) {
                const buffer = await ctx.msg.download() || await ctx.quoted.download();
                content = {
                    [type]: buffer,
                    caption: input
                };
            } else {
                content = {
                    text: input
                };
            }
            
            const { delay, duration } = tools.cmd.calculateDelay(groupJids.length);
            
            // Mengubah pesan estimasi waktu ke bahasa Inggris murni tanpa tools.msg.info
            const waitMsg = await ctx.reply(`Sending broadcast to ${groupJids.length} groups. Estimated time: ${tools.msg.convertMsToDuration(duration)}`);
            
            for (const groupJid of groupJids) {
                try {
                    await ctx.sendMessage(groupJid, {
                        ...content,
                        groupStatus: true
                    });
                    await tools.cmd.delay(delay);
                } catch {}
            }

            await ctx.editMessage(ctx.id, waitMsg.key, `Successfully sent broadcast to ${groupJids.length} groups.`);
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};