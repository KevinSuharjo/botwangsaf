const { VCardBuilder } = require("@itsreimau/gktw");

module.exports = {
    name: "owner",
    aliases: ["creator", "developer"],
    category: "information",
    code: async (ctx) => {
        try {
            // Berikan fallback string jika config.owner.organization tidak diisi
            const mainOrg = config.owner.organization || "DevOps Engineer";

            const owner = new VCardBuilder()
                .setFullName(config.owner.name)
                .setOrg(mainOrg)
                .setNumber(config.owner.id)
                .build();

            const coOwners = config.owner.co && Array.isArray(config.owner.co) && config.owner.co.length > 0 ?
                config.owner.co.filter(co => !co.invisible).map(co => ({
                    displayName: co.name,
                    vcard: new VCardBuilder()
                        .setFullName(co.name)
                        .setOrg(co.organization || mainOrg) // Fallback ke mainOrg jika co.organization kosong
                        .setNumber(co.id)
                        .build()
                })) : [];

            await ctx.reply({
                contacts: {
                    displayName: coOwners.length > 0 ? "Owner Bot" : config.owner.name,
                    contacts: [{
                        displayName: config.owner.name,
                        vcard: owner
                    }, ...coOwners]
                }
            });
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};