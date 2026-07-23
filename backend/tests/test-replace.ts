let mongoUri = "mongodb+srv://suman123:Suman@123@cluster0.rv8sxxa.mongodb.net/";
if (mongoUri && mongoUri.lastIndexOf('@') !== mongoUri.indexOf('@')) {
  const lastAt = mongoUri.lastIndexOf('@');
  const beforeLastAt = mongoUri.substring(0, lastAt);
  const afterLastAt = mongoUri.substring(lastAt);
  mongoUri = beforeLastAt.replace(/@/g, '%40') + afterLastAt;
}
console.log(mongoUri);
