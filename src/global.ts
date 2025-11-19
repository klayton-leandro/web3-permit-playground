import { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
  .css {
    all: inherit !important;
  } 

  .css-hw2qa1 {
    all: inherit !important;
  }

  .App {
    text-align: center;
  }

  .App-logo {
    height: 40vmin;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    .App-logo {
      animation: App-logo-spin infinite 20s linear;
    }
  }

  .App-header {
    background-color: #282c34;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: calc(10px + 2vmin);
    color: white;
  }

  .App-link {
    color: #61dafb;
  }

  @keyframes App-logo-spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
  
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;    
  }
  html,
  ul, 
  ol {  
    padding: 0;
    list-style-type: none;
    margin: 0;
  }
   
  a {
    text-decoration: none;
  }
  img {
    display: block;
  }
  ul {
    margin: 0;
    padding: 0
  }

  input:focus { 
    outline: none;
  }

  li {
    margin: 0;
    padding: 0
  }

  .swal2-dark {
    background-color: hsl(230deg 11.63% 8.43%);
    color: white; /* Cor do texto */
  }

  .swal2-dark .swal2-title {
    color: white; 
  }

  .swal2-dark .swal2-content {
    color: white; 
  }
`;
export default GlobalStyle;
