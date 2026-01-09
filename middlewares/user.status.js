const printStatus = (req, res, next) => {
  const obj = {
    params: req.params.id,
    method: req.method,
    ip: req.ip,
    path: req.path,
  };
  next();
};
export default printStatus;