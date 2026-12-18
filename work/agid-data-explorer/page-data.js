/* Data for the rebuilt Data Explorer. All result values are samples, not AGID figures. */
window.AGID = {
  labels: {
    title: "Data Explorer",
    sub: "Use the filters to create a custom query.",
    groups: {
      ds:  {label:"Data Set",      help:"Use the filters to select Data Set",       button:"Data Set",    pane:"Select Data Set",   q:"Data set"},
      yr:  {label:"Years",         help:"Use the filters to select Years",     button:"Years",        pane:"Select Years",      q:"Years"},
      geo: {label:"Geography",     help:"Use the filters to select Geography",   button:"Geography", pane:"Select Geography", q:"Geography"},
      el:  {label:"Data Elements", help:"Use the filters to select Data Elements", button:"Data Elements", pane:"Data Elements · Services", q:"Data elements"}
    },
    run: "Fetch Data",
    confirm: "Confirm",
    clear: "Clear Selections",
    clearAll: "Clear All Selections",
    results: "Results"
  },
  dataSets: [
    "State Performance Reports (SPR)",
    "American Indian, Alaskan Native, and Native Hawaiian PPR",
    "National Ombudsman Reporting System (NORS)",
    "National Survey of Older Americans Act Participants (NSOAAP)",
    "American Community Survey (ACS) Demographic Data",
    "American Community Survey (ACS) Special Tabulations on Aging",
    "Centers for Independent Living Program PPR",
    "State Independent Living Services Program PPR"
  ],
  years: ["2022","2021","2020","2019","2018","2017","2016","2015","2014","2013"],
  geoTypes: ["National","States & Territories","Tribal Organizations by Name","Tribal Organizations by State"],
  states: [
    ["Alabama","AL"],["Alaska","AK"],["Arizona","AZ"],["Arkansas","AR"],["California","CA"],["Colorado","CO"],["Connecticut","CT"],
    ["Delaware","DE"],["District of Columbia","DC"],["Florida","FL"],["Georgia","GA"],["Hawaii","HI"],["Idaho","ID"],["Illinois","IL"],
    ["Indiana","IN"],["Iowa","IA"],["Kansas","KS"],["Kentucky","KY"],["Louisiana","LA"],["Maine","ME"],["Maryland","MD"],
    ["Massachusetts","MA"],["Michigan","MI"],["Minnesota","MN"],["Mississippi","MS"],["Missouri","MO"],["Montana","MT"],
    ["Nebraska","NE"],["Nevada","NV"],["New Hampshire","NH"],["New Jersey","NJ"],["New Mexico","NM"],["New York","NY"],
    ["North Carolina","NC"],["North Dakota","ND"],["Ohio","OH"],["Oklahoma","OK"],["Oregon","OR"],["Pennsylvania","PA"],
    ["Rhode Island","RI"],["South Carolina","SC"],["South Dakota","SD"],["Tennessee","TN"],["Texas","TX"],["Utah","UT"],
    ["Vermont","VT"],["Virginia","VA"],["Washington","WA"],["West Virginia","WV"],["Wisconsin","WI"],["Wyoming","WY"],
    ["American Samoa","AS"],["Guam","GU"],["Northern Mariana Islands","MP"],["Puerto Rico","PR"],["U.S. Virgin Islands","VI"]
  ],
  cap: 5,
  setTags: {"State Performance Reports (SPR)":"SPR","American Community Survey (ACS) Demographic Data":"ACS"},
  catalogs: {
    "State Performance Reports (SPR)": {pane:"Services", cats:"services"},
    "American Community Survey (ACS) Demographic Data": {pane:"Population Data", cats:"population"}
  },
  population: [
    {name:"Population Data", total:25, note:"Population counts by age.", items:["Total Resident Population","Persons 60+","Persons 85+"]}
  ],
  popM: {AL:5.0,AK:0.73,AZ:7.2,AR:3.0,CA:39.5,CO:5.8,CT:3.6,DE:0.99,DC:0.69,FL:21.5,GA:10.7,HI:1.46,ID:1.84,IL:12.8,IN:6.8,IA:3.19,
    KS:2.94,KY:4.5,LA:4.66,ME:1.36,MD:6.18,MA:7.03,MI:10.1,MN:5.71,MS:2.96,MO:6.15,MT:1.08,NE:1.96,NV:3.1,NH:1.38,NJ:9.29,NM:2.12,
    NY:20.2,NC:10.4,ND:0.78,OH:11.8,OK:3.96,OR:4.24,PA:13.0,RI:1.1,SC:5.12,SD:0.89,TN:6.91,TX:29.1,UT:3.27,VT:0.64,VA:8.63,WA:7.71,
    WV:1.79,WI:5.89,WY:0.58,PR:3.29,GU:0.15,VI:0.09,AS:0.05,MP:0.05,National:331.4},
  perM: {"Congregate Meals":66,"Home Delivered Meals":88,"Nutrition Education":31,"Total Resident Population":1000000,"Persons 60+":232000,"Persons 85+":20000},
  buckets: ["Demographics","Services","Funding","Programs"],
  services: [
    {name:"Meals & Nutrition", total:6, note:"Meal and Nutrition related services", items:["Congregate Meals","Home Delivered Meals","Nutrition Education"]},
    {name:"Homemaker", total:9, note:"In-home caregiver related services."},
    {name:"Transportation", total:7, note:"Personal and medical transportation related services."},
    {name:"Case Management", total:13, note:"Social worker and administration related services."}
  ]
};
