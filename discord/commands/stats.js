const Discord = require("discord.js")
const { getStats } = require("@tables/stats")
const { matchesDiscordId } = require("logic-kit")
const { getUserById } = require("discord/modules/helpers")

async function response(msg, params) {
    let user = {
        id: params.user.id,
        username: params.user.username || params.user.user.username,
        avatar: params.user.displayAvatarURL()
    }
    let args = null
    if (!params.injected) {
        args = msg.options.getUser('person')
    } else if (params.params?.length > 0) {
        const id = matchesDiscordId(params.params[0])
        if (id) {
            user = await getUserById(id)
            if (user?.bot) {
                args = user
            } else if (user) {
                user.avatar = user.displayAvatarURL()
            } else {
                user = null
            }
        }
        if (!id || !user) {
            await msg.reply(`Could not find user: ${params.params[0]}`)
            return
        }
    }
    if (args !== null) {
        if (args.bot) {
            await msg.reply({
                content: 'Cannot get statistics for a bot!',
                flags: Discord.MessageFlags.Ephemeral
            })
            return
        }
        user.id = args.id
        user.username = args.username
        user.avatar = args.displayAvatarURL()
    }
    const stats = getStats(user.id) || {}
    const fields = Object.entries({
        fact: 'Facts',
        lie: 'Lies',
        prius: 'Priuses',
        effect: 'Effects',
        acronym: 'Acronyms',
        meme: 'Memes'
    }).map(([key, title]) => ({
        name: Discord.bold(title),
        value: `${stats[key] || 0}`,
        inline: true
    }))
    await msg.reply({
        embeds: [new Discord.EmbedBuilder()
            .setColor('#34EB3A')
            .setTitle('User Stats')
            .setAuthor({ name: user.username, iconURL: user.avatar })
            .addFields(...fields)
        ]
    })
}

module.exports = {
    response,
    contextMenu: () => {
        const name = 'View Stats'
        const command = new Discord.ContextMenuCommandBuilder()
            .setName(name)
            .setType(Discord.ApplicationCommandType.User)
        return {
            name,
            command,
            action: (interaction) => {
                const params = {
                    injected: true,
                    contextMenu: true,
                    user: { username: '.', displayAvatarURL: () => {} },
                    params: [Discord.userMention(interaction.targetUser?.id)]
                }
                return response(interaction, params)
            }
        }
    },
    argModifier: (builder) => {
        builder.addUserOption((option) => 
            option
                .setName('person')
                .setDescription('User to get stats of')
                .setRequired(false)
        )
    },
    helpMsg: 'Lists your daily stupid fact statistics.'
}
