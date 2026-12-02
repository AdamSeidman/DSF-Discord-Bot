const fs = require("fs")
const path = require("path")

let menuItems = null
const menuActions = {}

function getMenuActions() {
    if (Array.isArray(menuItems)) {
        return menuItems
    }
    menuItems = []

    const cmdDir = global.clearSlashCommands? '../logs' : '/commands'
    fs.readdirSync(path.join(__dirname, `../${cmdDir}`)).forEach((file) => {
        if (path.extname(file) === '.js') {
            const phrase = file.slice(0, file.indexOf('.'))
            const { contextMenu } = require(`../${cmdDir}/${phrase}`)
            if (typeof contextMenu !== 'function') return
            
            const { command, action, name } = contextMenu()
            if (!command || typeof action !== 'function' || typeof name !== 'string') return

            menuActions[name] = action
            menuItems.push(command)
        }
    })
    return menuItems
}

async function handleMenuCommand(interaction) {
    if (!Array.isArray(menuItems)) {
        getMenuActions()
    }
    if (!Object.hasOwn(menuActions, interaction?.commandName)) return
    const action = menuActions[interaction.commandName]
    if (typeof action !== 'function') return
    return action(interaction)
}

module.exports = {
    getMenuActions,
    handleMenuCommand
}
