const getId = (schema) => {
    return schema?.['_id']?.toString()
}

module.exports = {
    getId
}