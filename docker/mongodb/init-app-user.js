const database = process.env.MONGO_INITDB_DATABASE
const username = process.env.MONGO_APP_USERNAME
const password = process.env.MONGO_APP_PASSWORD

if (!database || !username || !password) {
  throw new Error(
    'MongoDB application database, username, and password are required'
  )
}

db.getSiblingDB(database).createUser({
  user: username,
  pwd: password,
  roles: [{ role: 'readWrite', db: database }]
})
