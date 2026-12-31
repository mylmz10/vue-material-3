import{_ as l}from"./MdMenu-BKrwuxXa.js";import{b as t,E as i,l as m,B as c,x as M,o as a,r as p}from"./iframe-C6z_LBMo.js";import{_ as r}from"./MdMenuItem-B5gEDAo6.js";import{_ as b}from"./MdSubMenu-BROzT6Io.js";import{_ as d}from"./MdFilledButton-CA_0KKZ1.js";import"./isRtl-oJTgKvcA.js";import"./preload-helper-PPVm8Dsz.js";import"./MdIcon-z96tpM9N.js";import"./MdRipple-DqjdX9aU.js";import"./MdButtonBase-YNkyOAq1.js";import"./buttonSharedProps-DTWGek1E.js";const _=["aria-labelledby"],o={__name:"MdMenuGroup",props:{label:{type:String,default:""}},setup(e){const n=`md-menu-group-${M()}`;return(u,v)=>(a(),t("div",{class:"md-menu-group",role:"group","aria-labelledby":e.label?n:void 0},[e.label?(a(),t("div",{key:0,id:n,class:"md-menu-group__label"},i(e.label),1)):m("",!0),c(u.$slots,"default")],8,_))}};o.__docgenInfo=Object.assign({displayName:o.name??o.__name},{exportName:"default",displayName:"MdMenuGroup",description:"",tags:{},props:[{name:"label",type:{name:"string"},defaultValue:{func:!1,value:"''"}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/vue-material-3/vue-material-3/src/components/menu/MdMenuGroup.vue"]});const O={title:"Components/Menu",component:l,args:{modelValue:!1}},f=e=>({components:{MdMenu:l,MdMenuItem:r,MdSubMenu:b,MdFilledButton:d},setup(){const n=p(e.modelValue);return{args:e,open:n}},template:`<MdMenu v-model="open" :close-on-outside-click="args.closeOnOutsideClick" :close-on-select="args.closeOnSelect">
    <template #activator="{ onClick, onKeydown }">
      <MdFilledButton label="Open Menu" @click="onClick" @keydown="onKeydown" />
    </template>
    <MdMenuItem label="Profile" icon="person" />
    <MdSubMenu label="Share" icon="share">
      <MdMenuItem label="Copy Link" icon="link" />
      <MdMenuItem label="Email" icon="mail" />
    </MdSubMenu>
    <MdMenuItem label="Archive" icon="archive" />
    <MdMenuItem label="Delete" icon="delete" :disabled="true" />
  </MdMenu>`}),E=f.bind({}),s=e=>({components:{MdMenu:l,MdMenuGroup:o,MdMenuItem:r,MdFilledButton:d},setup:()=>({args:e}),template:`<MdMenu variant="expressive" :color="args.color">
    <template #activator="{ onClick, onKeydown }">
      <MdFilledButton label="Open Menu" @click="onClick" @keydown="onKeydown" />
    </template>
    <MdMenuGroup label="Sort by">
      <MdMenuItem label="Name" selected />
      <MdMenuItem label="Date" />
    </MdMenuGroup>
    <MdMenuGroup>
      <MdMenuItem label="Archive" icon="archive" />
      <MdMenuItem label="Delete" icon="delete" disabled />
    </MdMenuGroup>
  </MdMenu>`});s.args={color:"standard"};s.argTypes={color:{control:"select",options:["standard","vibrant"]}};const $=["Menu","Expressive"];export{s as Expressive,E as Menu,$ as __namedExportsOrder,O as default};
