import { getInstallMethods } from "../../utils/install-methods";

export default defineEventHandler(async () => {
  const methods = await getInstallMethods();
  if (!methods) {
    throw createError({ statusCode: 502, message: "Failed to load the install methods" });
  }
  return methods;
});
