const WASF = require("wa-sticker-formatter");

module.exports = {
    name: "telegramstickerdl",
    aliases: ["telesticker", "telegramsticker"],
    category: "downloader",
    permissions: {
        premium: true
    },
    code: async (ctx) => {
        const url = ctx.args[0] || tools.cmd.extractUrlFromText(ctx.quoted?.body);

        if (!url)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                tools.msg.generateCmdExample(ctx.used, "https://t.me/addstickers/ReiAyanamiEvangelionCute")
            );

        const isUrl = tools.cmd.isUrl(url);
        if (!isUrl) return await ctx.reply(tools.msg.info(config.msg.urlInvalid));

        try {
            const apiUrl = tools.api.createUrl("nexray", "/tools/telegram-sticker", {
                url
            });
            const result = (await axios.get(apiUrl)).data.result;
            const stickerPacks = await prepareStickerPack(result.sticker, result.title, `t.me/${result.name}`, ctx.msg.key.id);

            // Jika semua stiker gagal diproses/terlalu besar
            if (stickerPacks.length === 0 || stickerPacks[0].stickers.length === 0) {
                return await ctx.reply(tools.msg.info("Failed to pack stickers. All files exceeded the 1MB size limit."));
            }

            for (const stickerPack of stickerPacks) {
                await ctx.reply({
                    cover: stickerPack.cover,
                    stickers: stickerPack.stickers,
                    name: stickerPack.name,
                    publisher: stickerPack.publisher,
                    description: stickerPack.description
                });
            }
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};

// Modifikasi fungsi build dengan kompresi ekstra jika ukuran file > 1MB
async function createSticker(stickerUrl, emoji, id, quality = 50) {
    let stickerBuffer = await new WASF.Sticker(stickerUrl)
        .setPack(config.sticker.packname)
        .setAuthor(config.sticker.author)
        .setType(WASF.StickerTypes.FULL)
        .setCategories([emoji])
        .setID(id)
        .setQuality(quality)
        .build();

    // Jika ukuran buffer melebihi 1MB (1048576 byte) dan kualitas masih bisa diturunkan
    if (stickerBuffer.length > 1024 * 1024 && quality > 20) {
        // Coba kompres ulang dengan kualitas lebih rendah (25)
        stickerBuffer = await new WASF.Sticker(stickerUrl)
            .setPack(config.sticker.packname)
            .setAuthor(config.sticker.author)
            .setType(WASF.StickerTypes.FULL)
            .setCategories([emoji])
            .setID(id)
            .setQuality(25) 
            .build();
    }

    return stickerBuffer;
}

function chunkArray(array, chunkSize) {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
        chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
}

async function prepareStickerPack(stickers, title, publisher, packId) {
    const maxPerPack = 30;
    const stickerChunks = chunkArray(stickers, maxPerPack);
    const packs = [];

    for (let packIndex = 0; packIndex < stickerChunks.length; packIndex++) {
        const chunk = stickerChunks[packIndex];

        // Memproses stiker dan membuang stiker yang tetap bandel berukuran > 1MB
        const processedStickers = await Promise.all(chunk.map(async (sticker) => {
            const buffer = await createSticker(sticker.url, sticker.emoji, packId);
            
            // Jika setelah dikompres ulang ukurannya masih di atas 1MB, abaikan berkas ini (return null)
            if (buffer.length > 1024 * 1024) return null; 

            return {
                data: buffer,
                emojis: [sticker.emoji]
            };
        }));

        // Filter data bernilai null (stiker yang dibuang karena kegedean)
        const validStickers = processedStickers.filter(Boolean);

        // Jangan masukkan pack jika tidak ada stiker yang valid di dalamnya
        if (validStickers.length === 0) continue;

        // Ambil stiker pertama yang valid untuk dijadikan cover pack
        const coverBuffer = validStickers[0].data;

        packs.push({
            name: `${title}${stickerChunks.length > 1 ? ` (${packIndex + 1}/${stickerChunks.length})` : ""}`,
            publisher: publisher,
            description: `Packed by ${config.bot.name}`,
            cover: coverBuffer,
            stickers: validStickers
        });
    }

    return packs;
}