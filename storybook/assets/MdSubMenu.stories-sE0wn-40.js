import{r as t}from"./iframe-C6z_LBMo.js";import{_ as a}from"./MdMenu-BKrwuxXa.js";import{_ as e}from"./MdSubMenu-BROzT6Io.js";import{_ as i}from"./MdMenuItem-B5gEDAo6.js";import{_ as l}from"./MdFilledButton-CA_0KKZ1.js";import"./preload-helper-PPVm8Dsz.js";import"./isRtl-oJTgKvcA.js";import"./MdIcon-z96tpM9N.js";import"./MdRipple-DqjdX9aU.js";import"./MdButtonBase-YNkyOAq1.js";import"./buttonSharedProps-DTWGek1E.js";const k={title:"Components/Menu",component:e,args:{label:"Share",icon:"share"}},m=n=>({components:{MdMenu:a,MdSubMenu:e,MdMenuItem:i,MdFilledButton:l},setup(){const o=t(!1);return{args:n,open:o}},template:`<MdMenu v-model="open">
    <template #activator="{ onClick, onKeydown }">
      <MdFilledButton label="Open Menu" @click="onClick" @keydown="onKeydown" />
    </template>

    <MdMenuItem label="Profile" icon="person" />

    <MdSubMenu :label="args.label" :icon="args.icon">
      <MdMenuItem label="Copy link" icon="link" />
      <MdMenuItem label="Send email" icon="mail" />
      <MdMenuItem label="Share to workspace" icon="groups" />
    </MdSubMenu>
  </MdMenu>`}),I=m.bind({}),g=["SubMenu"];export{I as SubMenu,g as __namedExportsOrder,k as default};
