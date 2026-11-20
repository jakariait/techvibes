const UserProductGallery = require("../models/UserProductGallery");
const unlinkImage = require("../utility/unlinkImage");

exports.addProduct = async (userId, product) => {
  let gallery = await UserProductGallery.findOne({ userId });

  if (gallery) {
    gallery.products.push(product);
  } else {
    gallery = new UserProductGallery({ userId, products: [product] });
  }

  return await gallery.save();
};

exports.getProducts = async (userId) => {
  return await UserProductGallery.findOne({ userId });
};

exports.updateProduct = async (userId, index, updates) => {
  const gallery = await UserProductGallery.findOne({ userId });
  if (!gallery || !gallery.products[index]) return null;

  const oldImage = gallery.products[index].productImage;

  gallery.products[index] = { ...gallery.products[index]._doc, ...updates };
  await gallery.save();

  if (updates.productImage && updates.productImage !== oldImage) {
    await unlinkImage(oldImage);
  }

  return gallery;
};

exports.deleteProduct = async (userId, index) => {
  const gallery = await UserProductGallery.findOne({ userId });
  if (!gallery || !gallery.products[index]) return null;

  const deletedImage = gallery.products[index].productImage;

  gallery.products.splice(index, 1);
  await gallery.save();

  await unlinkImage(deletedImage);

  return gallery;
};
