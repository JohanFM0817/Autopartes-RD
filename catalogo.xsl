<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/catalogo">
    <div class="resultado-xslt">
      <div class="grid">
        <xsl:for-each select="pieza">
          <article class="card" data-categoria="{categoria}" data-marca="{marca}" data-tipo="{@tipo}" data-precio="{precio}" data-stock="{stock}" data-nombre="{nombre}">
            <div class="card-top"><span class="card-icono" aria-hidden="true"><xsl:value-of select="@icono"/></span><span class="etiqueta"><xsl:value-of select="categoria"/></span></div>
            <div class="card-cuerpo">
              <span class="tipo"><xsl:value-of select="@tipo"/></span>
              <h3><xsl:value-of select="nombre"/></h3>
              <p class="comp">Compatible: <xsl:value-of select="compatibilidad"/></p>
              <p><xsl:value-of select="descripcion"/></p>
              <div class="card-pie">
                <span class="precio"><small>RD$</small><xsl:value-of select="format-number(precio,'#,##0')"/></span>
                <span>
                  <xsl:attribute name="class"><xsl:choose><xsl:when test="stock=0">stock agotado</xsl:when><xsl:when test="stock &lt; 20">stock bajo</xsl:when><xsl:otherwise>stock</xsl:otherwise></xsl:choose></xsl:attribute>
                  <xsl:choose><xsl:when test="stock=0">Agotado</xsl:when><xsl:otherwise>Stock: <xsl:value-of select="stock"/></xsl:otherwise></xsl:choose>
                </span>
              </div>
              <xsl:choose>
                <xsl:when test="stock=0"><a class="btn gris" href="contact.html">Avisarme cuando llegue</a></xsl:when>
                <xsl:otherwise><a class="btn" href="contact.html">Cotizar esta pieza</a></xsl:otherwise>
              </xsl:choose>
            </div>
          </article>
        </xsl:for-each>
      </div>
      <h2 id="tabla-titulo">Tabla comparativa de piezas</h2>
      <div class="tabla-wrap">
        <table aria-labelledby="tabla-titulo">
          <caption>Inventario con tipo, marca, precio en pesos dominicanos, stock y compatibilidad</caption>
          <thead>
            <tr><th scope="col">Código</th><th scope="col">Pieza</th><th scope="col">Tipo</th><th scope="col">Marca</th><th scope="col">Precio (RD$)</th><th scope="col">Stock</th><th scope="col">Compatibilidad</th></tr>
          </thead>
          <tbody>
            <xsl:for-each select="pieza">
              <xsl:sort select="nombre"/>
              <tr>
                <th scope="row"><xsl:value-of select="@id"/></th>
                <td><xsl:value-of select="nombre"/></td>
                <td><xsl:value-of select="@tipo"/></td>
                <td><xsl:value-of select="marca"/></td>
                <td><xsl:value-of select="format-number(precio,'#,##0.00')"/></td>
                <td><xsl:value-of select="stock"/></td>
                <td><xsl:value-of select="compatibilidad"/></td>
              </tr>
            </xsl:for-each>
          </tbody>
        </table>
      </div>
    </div>
  </xsl:template>
</xsl:stylesheet>
