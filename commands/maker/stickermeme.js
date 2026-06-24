const WASF = require("wa-sticker-formatter");

module.exports = {
    name: "stickermeme",
    aliases: ["smeme", "stikermeme"],
    category: "maker",
    permissions: {
        coin: 10
    },
    code: async (ctx) => {
        const input = ctx.text;

        if (!input)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                tools.msg.generateCmdExample(ctx.used, "Hay|P SV")
            );

        const [checkMedia, checkQuotedMedia] = [
            tools.cmd.checkMedia(ctx.msg.messageType, ["image", "sticker"]),
            tools.cmd.checkQuotedMedia(ctx.quoted?.messageType, ["image", "sticker"])
        ];

        // Mengirim teks murni tanpa tools.msg.info agar tidak miring dan tanpa simbol
        if (!checkMedia && !checkQuotedMedia) return await ctx.reply("Please send or reply to an image or sticker!");

        try {
            let [top, bottom] = input.split("|").map(inp => inp);
            [top, bottom] = bottom ? [top || " ", bottom] : [" ", top || " "];
            const uploadUrl = await ctx.msg.upload() || await ctx.quoted.upload();
            const result = tools.api.createUrl("nexray", "/maker/smeme", {
                text_atas: top,
                text_bawah: bottom,
                background: uploadUrl
            });
            
            let sticker = await new WASF.Sticker(result)
                .setPack(config.sticker.packname)
                .setAuthor(config.sticker.author)
                .setType(WASF.StickerTypes.FULL)
                .setCategories(["🌕"])
                .setID(ctx.msg.key.id)
                .setQuality(50)
                .build();

            if (sticker.length > 1024 * 1024) {
                sticker = await new WASF.Sticker(result)
                    .setPack(config.sticker.packname)
                    .setAuthor(config.sticker.author)
                    .setType(WASF.StickerTypes.FULL)
                    .setCategories(["🌕"])
                    .setID(ctx.msg.key.id)
                    .setQuality(25)
                    .build();
            }

            if (sticker.length > 1024 * 1024) {
                return await ctx.reply("Generated sticker exceeds the 1MB size limit. Please try with shorter text or a smaller image.");
            }

            await ctx.reply({
                sticker
            });
        } catch (error) {
            await tools.cmd.handleError(ctx, error, true);
        }
    }
};