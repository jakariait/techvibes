const Company = require("../models/CompanyModel");
const unlinkImage = require("../utility/unlinkImage");

const createCompany = (data) => Company.create(data);

const getAllCompanies = () => Company.find();

const getCompanyById = (id) => Company.findById(id);

const updateCompany = async (id, data) => {
  const existing = await Company.findById(id);
  if (!existing) return null;

  const oldLogo = existing.companyLogo;

  const updated = await Company.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (data.companyLogo && data.companyLogo !== oldLogo) {
    await unlinkImage(oldLogo);
  }

  return updated;
};

const deleteCompany = async (id) => {
  const existing = await Company.findById(id);
  if (!existing) return null;

  if (existing.companyLogo) {
    await unlinkImage(existing.companyLogo);
  }

  return await Company.findByIdAndDelete(id);
};

module.exports = {
  createCompany,
  getAllCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
};
