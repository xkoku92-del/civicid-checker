/* Pure format validation. No network calls or registry lookups. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CivicChecker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const states = {
    AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh', AS:'Assam',
    BR:'Bihar', CH:'Chandigarh', CG:'Chhattisgarh', CT:'Chhattisgarh', DD:'Daman and Diu', DN:'Dadra and Nagar Haveli',
    DL:'Delhi', GA:'Goa', GJ:'Gujarat', HP:'Himachal Pradesh', HR:'Haryana', JH:'Jharkhand',
    JK:'Jammu and Kashmir', KA:'Karnataka', KL:'Kerala', LA:'Ladakh', LD:'Lakshadweep',
    MH:'Maharashtra', ML:'Meghalaya', MN:'Manipur', MP:'Madhya Pradesh', MZ:'Mizoram',
    NL:'Nagaland', OR:'Odisha', PB:'Punjab', PY:'Puducherry', RJ:'Rajasthan', SK:'Sikkim',
    TN:'Tamil Nadu', TG:'Telangana', TR:'Tripura', UP:'Uttar Pradesh', UT:'Uttarakhand',
    WB:'West Bengal', TS:'Telangana (legacy code)', UK:'Uttarakhand (legacy code)',
    OD:'Odisha (legacy code)', OT:'Other territory'
  };
  const types = {
    PTC:'Private limited company', PLC:'Public limited company', OPC:'One Person Company',
    NPL:'Not-for-profit / Section 8 company', GOI:'Central government company',
    SGC:'State government company', FLC:'Foreign public company incorporated in India',
    FTC:'Foreign private company incorporated in India', GAP:'Guarantee / association public company',
    GAT:'Guarantee / association private company', ULL:'Unlimited liability public company',
    ULT:'Unlimited liability private company'
  };
  function validate(raw, currentYear = new Date().getFullYear()) {
    const id = String(raw).trim().toUpperCase();
    const base = {id, valid:false, kind:'Unknown', type:'—', listing:'—', state:'—', year:'—', errors:[]};
    const errors = base.errors;
    if (!id) { errors.push('Identifier is empty.'); return base; }
    // A compact LLPIN is accepted and displayed with its conventional hyphen.
    if (/^[A-Z]{3}-?\d{4}$/.test(id)) {
      base.id = id.replace(/^([A-Z]{3})-?(\d{4})$/, '$1-$2');
      return {...base, valid:true, kind:'LLPIN', type:'Limited liability partnership'};
    }
    if ((id.length <= 8 && !/^[LU]\d/.test(id)) || /^[A-Z]{3}-/.test(id) && id.length <= 10) {
      base.kind = 'LLPIN';
      if (!/^[A-Z]{3}/.test(id)) errors.push('LLPIN must begin with three letters.');
      if (!/^[A-Z]{3}-?\d{4}$/.test(id)) errors.push('LLPIN needs four digits after the three letters, for example AAA-1234.');
      return base;
    }
    base.kind = 'CIN';
    if (id.length !== 21) {
      errors.push('CIN must have 21 characters; this entry has ' + id.length + '.');
      return base;
    }
    const listing = id[0], industry = id.slice(1,6), state = id.slice(6,8);
    const year = id.slice(8,12), type = id.slice(12,15), reg = id.slice(15);
    if (!/^[LU]$/.test(listing)) errors.push('Listing status must be L (listed) or U (unlisted).');
    if (!/^\d{5}$/.test(industry)) errors.push('Industry code must contain five digits in positions 2–6.');
    if (!/^[A-Z]{2}$/.test(state)) errors.push('State code must contain two letters in positions 7–8.');
    else if (!Object.hasOwn(states, state)) errors.push('Unrecognized state or territory code: ' + state + '.');
    if (!/^\d{4}$/.test(year)) errors.push('Incorporation year must contain four digits in positions 9–12.');
    else if (Number(year) === 0 || Number(year) > currentYear) errors.push('Incorporation year must be a nonzero year no later than ' + currentYear + '.');
    if (!/^[A-Z]{3}$/.test(type)) errors.push('Company type must contain three letters in positions 13–15.');
    else if (!Object.hasOwn(types, type)) errors.push('Unrecognized company type code: ' + type + '.');
    if (!/^\d{6}$/.test(reg)) errors.push('ROC registration number must contain six digits in positions 16–21.');
    if (errors.length) return base;
    return {...base, valid:true, type:types[type], listing:listing === 'L' ? 'Listed' : 'Unlisted',
      state:states[state], year, industry, stateCode:state, typeCode:type, registration:reg};
  }
  return {validate, states, types};
});
